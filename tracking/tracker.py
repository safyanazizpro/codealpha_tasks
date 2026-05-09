import cv2
import time
import threading
import os
import csv
from datetime import datetime
from ultralytics import YOLO
from deep_sort_realtime.deepsort_tracker import DeepSort

class VideoStream:
    """
    Threaded Video Stream to read frames asynchronously.
    This prevents camera I/O from blocking the main processing loop, improving FPS.
    """
    def __init__(self, src=0):
        self.stream = cv2.VideoCapture(src)
        self.grabbed, self.frame = self.stream.read()
        self.stopped = False
        self.lock = threading.Lock()

    def start(self):
        """Start the thread to read frames from the video stream."""
        t = threading.Thread(target=self.update, args=())
        t.daemon = True
        t.start()
        return self

    def update(self):
        """Keep looping infinitely until the thread is stopped."""
        while True:
            if self.stopped:
                return
            
            grabbed, frame = self.stream.read()
            with self.lock:
                self.grabbed = grabbed
                self.frame = frame

    def read(self):
        """Return the frame most recently read."""
        with self.lock:
            return self.grabbed, self.frame

    def stop(self):
        """Indicate that the thread should be stopped."""
        self.stopped = True
        self.stream.release()

class Detector:
    """
    Wrapper for the YOLOv8 object detection model.
    Handles frame resizing and formatting detections for DeepSORT.
    """
    def __init__(self, model_path="yolov8n.pt", imgsz=640, conf_thresh=0.5, target_classes=[0]):
        try:
            self.model = YOLO(model_path)
        except Exception as e:
            print(f"[ERROR] Failed to load YOLO model: {e}")
            raise e
        self.imgsz = imgsz
        self.conf_thresh = conf_thresh
        self.target_classes = target_classes # [0] for 'person' in COCO dataset

    def detect(self, frame):
        """
        Run inference on the frame.
        Optionally resizes the frame for performance, but YOLOv8 handles imgsz internally during inference.
        """
        # We can pass imgsz directly to the model call for consistent resizing
        results = self.model(frame, imgsz=self.imgsz, verbose=False)[0]
        detections = []

        for r in results.boxes.data.tolist():
            x1, y1, x2, y2, confidence, class_id = r
            
            # Filter by confidence and target classes
            if confidence > self.conf_thresh and (not self.target_classes or int(class_id) in self.target_classes):
                # DeepSORT expects [left, top, width, height]
                w = x2 - x1
                h = y2 - y1
                detections.append([[x1, y1, w, h], confidence, int(class_id)])
        
        return detections

class Tracker:
    """
    Wrapper for DeepSORT tracking algorithm.
    """
    def __init__(self):
        # Tuning parameters for DeepSORT
        # max_age: Remember object for 30 frames (approx 1 second at 30fps) if occluded
        # n_init: Require 3 consistent detections to confirm track (reduces false positives)
        # max_cosine_distance: 0.3 is strict, prevents ID switching between similar objects
        # nms_max_overlap: 1.0 allows overlapping bounding boxes (good for crowds)
        self.tracker = DeepSort(
            max_age=30,
            n_init=3,
            nms_max_overlap=1.0,
            max_cosine_distance=0.3
        )

    def update(self, detections, frame):
        """Update tracks based on new detections."""
        return self.tracker.update_tracks(detections, frame=frame)

def main():
    print("[INFO] Starting video stream...")
    # 1. Initialize Video Stream
    try:
        vs = VideoStream(src=0).start()
        time.sleep(1.0) # Warm up camera
    except Exception as e:
        print(f"[ERROR] Could not start video stream: {e}")
        return

    # Check if we can actually read a frame
    grabbed, _ = vs.read()
    if not grabbed:
        print("[ERROR] Camera connected but cannot read frames.")
        vs.stop()
        return

    # 2. Initialize Detector and Tracker
    detector = Detector(model_path="yolov8n.pt", imgsz=640, conf_thresh=0.5)
    tracker = Tracker()

    # For FPS calculation
    prev_time = time.time()
    
    # Line crossing variables (O(1) lookups to maintain FPS)
    cross_count = 0
    counted_ids = set()
    previous_y = {}
    last_cross_time = 0  # To handle line color flash

    # Initialize CSV logging
    csv_file = "traffic_logs.csv"
    if not os.path.exists(csv_file):
        with open(csv_file, mode='w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(["Timestamp", "Track_ID", "Class_Name", "Direction"])

    print("[INFO] Starting tracking loop. Press 'q' to quit.")
    try:
        while True:
            grabbed, frame = vs.read()
            
            if not grabbed or frame is None:
                print("[WARNING] Empty frame encountered or camera disconnected. Attempting to reconnect...")
                time.sleep(0.5) # Wait before retry
                continue

            # Performance Optimization: You could implement frame skipping here
            # e.g., if frame_count % 2 != 0: continue

            # 3. Detection Phase
            detections = detector.detect(frame)

            # 4. Tracking Phase
            tracks = tracker.update(detections, frame)

            # Get frame dimensions for the line
            frame_height, frame_width = frame.shape[:2]
            line_y = int(frame_height * 0.70)

            # 5. Drawing Phase & Line Crossing Logic
            for track in tracks:
                if not track.is_confirmed():
                    continue
                
                track_id = track.track_id
                ltrb = track.to_ltrb() # Left, Top, Right, Bottom
                
                x1, y1, x2, y2 = map(int, ltrb)
                center_y = int((y1 + y2) / 2)

                # Line crossing logic (Bidirectional)
                if track_id in previous_y:
                    prev_y = previous_y[track_id]
                    # Check if the line is strictly between prev_y and center_y
                    if ((prev_y < line_y and center_y >= line_y) or (prev_y > line_y and center_y <= line_y)) and track_id not in counted_ids:
                        cross_count += 1
                        counted_ids.add(track_id)
                        last_cross_time = time.time()  # Trigger green flash

                        # Determine direction (Top to Bottom = Inbound)
                        direction = "Inbound" if prev_y < line_y else "Outbound"
                        
                        # Event-Driven Logging
                        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                        with open(csv_file, mode='a', newline='') as f:
                            writer = csv.writer(f)
                            writer.writerow([timestamp, track_id, "person", direction])
                
                # Update previous Y coordinate for this track
                previous_y[track_id] = center_y

                # Draw bounding box and ID
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(frame, f"ID: {track_id}", (x1, y1 - 10), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
                # Draw center point (Red)
                cv2.circle(frame, (int((x1 + x2) / 2), center_y), 4, (0, 0, 255), -1)

            # Draw the horizontal tripwire line
            # Red by default, Green briefly if a cross was detected
            line_color = (0, 0, 255) # BGR Red
            if time.time() - last_cross_time < 0.3: # Flash green for 0.3 seconds
                line_color = (0, 255, 0) # BGR Green
            cv2.line(frame, (0, line_y), (frame_width, line_y), line_color, 2)

            # Display crossing count
            cv2.putText(frame, f"Crossed: {cross_count}", (10, 70), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 0, 0), 2)
                        
            # On-Screen Feedback for logging
            if time.time() - last_cross_time < 0.5:
                cv2.putText(frame, "Log Saved!", (10, 110), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

            # Calculate and display FPS
            current_time = time.time()
            fps = 1 / (current_time - prev_time)
            prev_time = current_time
            cv2.putText(frame, f"FPS: {int(fps)}", (10, 30), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)

            # Display the frame
            cv2.imshow("Real-Time Object Tracking", frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

    except KeyboardInterrupt:
        print("[INFO] Interrupted by user.")
    except Exception as e:
        print(f"[ERROR] An unexpected error occurred: {e}")
    finally:
        # 6. Cleanup
        print("[INFO] Cleaning up...")
        vs.stop()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    main()