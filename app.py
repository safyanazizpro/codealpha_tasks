import streamlit as st
import cv2
import pandas as pd
import time
import threading
import os
import csv
import tempfile
import numpy as np
from datetime import datetime
from ultralytics import YOLO
from deep_sort_realtime.deepsort_tracker import DeepSort

st.set_page_config(page_title="Ultimate YOLO Tracker", layout="wide")

class VideoStream:
    def __init__(self, src=0):
        self.stream = cv2.VideoCapture(src)
        self.grabbed, self.frame = self.stream.read()
        self.stopped = False
        self.lock = threading.Lock()

    def start(self):
        t = threading.Thread(target=self.update, args=())
        t.daemon = True
        t.start()
        return self

    def update(self):
        while True:
            if self.stopped:
                return
            grabbed, frame = self.stream.read()
            with self.lock:
                self.grabbed = grabbed
                self.frame = frame

    def read(self):
        with self.lock:
            return self.grabbed, self.frame

    def stop(self):
        self.stopped = True
        self.stream.release()

class Detector:
    def __init__(self, model_path="yolov8n.pt", imgsz=640, conf_thresh=0.5, target_classes=[0]):
        self.model = YOLO(model_path)
        self.imgsz = imgsz
        self.conf_thresh = conf_thresh
        self.target_classes = target_classes 

    def detect(self, frame):
        results = self.model(frame, imgsz=self.imgsz, verbose=False)[0]
        detections = []
        for r in results.boxes.data.tolist():
            x1, y1, x2, y2, confidence, class_id = r
            if confidence > self.conf_thresh and (not self.target_classes or int(class_id) in self.target_classes):
                w = x2 - x1
                h = y2 - y1
                detections.append([[x1, y1, w, h], confidence, int(class_id)])
        return detections

class Tracker:
    def __init__(self, nms_max_overlap=1.0):
        self.tracker = DeepSort(
            max_age=30,
            n_init=3,
            nms_max_overlap=nms_max_overlap,
            max_cosine_distance=0.3
        )
    def update(self, detections, frame):
        return self.tracker.update_tracks(detections, frame=frame)

def init_session_state():
    if 'vs' not in st.session_state:
        st.session_state.vs = None
    if 'detector' not in st.session_state:
        st.session_state.detector = None
    if 'tracker' not in st.session_state:
        st.session_state.tracker = None
    if 'in_zone_status' not in st.session_state:
        st.session_state.in_zone_status = {}  # track_id -> bool
    if 'last_cross_time' not in st.session_state:
        st.session_state.last_cross_time = 0
    if 'enter_count' not in st.session_state:
        st.session_state.enter_count = 0
    if 'exit_count' not in st.session_state:
        st.session_state.exit_count = 0
    if 'current_model' not in st.session_state:
        st.session_state.current_model = None

def main():
    init_session_state()

    st.sidebar.title("Configuration")
    
    # 1. Model Selection
    model_choice = st.sidebar.selectbox("Select YOLO Model", ["yolov8n.pt", "yolov8s.pt", "yolov8m.pt"])
    
    conf_thresh = st.sidebar.slider("Confidence Threshold", 0.0, 1.0, 0.5, 0.05)
    iou_thresh = st.sidebar.slider("IoU Threshold", 0.0, 1.0, 1.0, 0.05)
    eco_mode = st.sidebar.checkbox("Eco-Mode (Skip Frames)", value=False)
    
    # Update objects with UI values
    if st.session_state.detector is None or st.session_state.current_model != model_choice:
        st.session_state.detector = Detector(model_path=model_choice, conf_thresh=conf_thresh)
        st.session_state.current_model = model_choice
    else:
        st.session_state.detector.conf_thresh = conf_thresh

    if st.session_state.tracker is None or st.session_state.tracker.tracker.nms_max_overlap != iou_thresh:
        st.session_state.tracker = Tracker(nms_max_overlap=iou_thresh)

    st.sidebar.markdown("---")
    
    # 2. Video Upload
    video_file = st.sidebar.file_uploader("Upload Video (Optional)", type=['mp4', 'avi', 'mov'])
    video_src = 0
    if video_file is not None:
        tfile = tempfile.NamedTemporaryFile(delete=False) 
        tfile.write(video_file.read())
        video_src = tfile.name

    col1, col2 = st.sidebar.columns(2)
    start_btn = col1.button("Start Feed")
    stop_btn = col2.button("Stop Feed")

    csv_file = "traffic_logs.csv"
    if os.path.exists(csv_file):
        with open(csv_file, "rb") as f:
            st.sidebar.download_button("Download Logs", f, "traffic_logs.csv", "text/csv")
    else:
        with open(csv_file, mode='w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(["Timestamp", "Track_ID", "Class_Name", "Event"])

    # --- CUSTOM CSS FOR BEAUTIFUL UI ---
    st.markdown("""
        <style>
        .stApp { background-color: #0E1117; color: #FFFFFF; }
        [data-testid="stSidebar"] { background-color: #161b22; }
        h1 { color: #00FF00 !important; font-weight: 800; font-family: 'Segoe UI', Tahoma, sans-serif; text-align: center; }
        h3 { color: #AAAAAA !important; font-weight: 600; text-align: center; }
        div[data-testid="stMetric"] {
            background-color: #1E2130;
            border-radius: 12px;
            padding: 20px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            border-left: 5px solid #00FF00;
            text-align: center;
        }
        div[data-testid="stMetricValue"] { color: #00FF00; font-size: 2.5rem; font-weight: 800; }
        .stButton>button {
            background: linear-gradient(135deg, #00C9FF 0%, #92FE9D 100%);
            color: black;
            border: none;
            border-radius: 8px;
            font-weight: bold;
            padding: 0.5rem 1rem;
            transition: all 0.3s ease;
        }
        .stButton>button:hover {
            transform: scale(1.05);
            box-shadow: 0 4px 15px rgba(0, 255, 128, 0.4);
        }
        .stDownloadButton>button {
            background: linear-gradient(135deg, #FF416C 0%, #FF4B2B 100%);
            color: white;
        }
        </style>
    """, unsafe_allow_html=True)
    # ------------------------------------

    st.title("🛡️ Ultimate Polygon Tracker")

    main_col, stat_col = st.columns([2, 1])
    
    with main_col:
        st.markdown("### 🎥 Live Camera Feed")
        frame_placeholder = st.empty()
        
    with stat_col:
        st.markdown("### 📊 Live Statistics")
        metric_placeholder = st.empty()
        chart_placeholder = st.empty()

    if start_btn:
        if st.session_state.vs is None:
            st.session_state.vs = VideoStream(src=video_src).start()
            time.sleep(1.0)
            
    if stop_btn:
        if st.session_state.vs is not None:
            st.session_state.vs.stop()
            st.session_state.vs = None

    if st.session_state.vs is not None:
        frame_count = 0
        prev_time = time.time()
        
        while True:
            grabbed, frame = st.session_state.vs.read()
            if not grabbed or frame is None:
                time.sleep(0.01)
                continue
                
            frame_count += 1
            frame_height, frame_width = frame.shape[:2]
            
            # 3. Polygon Definition (Centered Rectangle)
            poly_pts = np.array([
                [int(frame_width*0.3), int(frame_height*0.3)],
                [int(frame_width*0.7), int(frame_height*0.3)],
                [int(frame_width*0.7), int(frame_height*0.7)],
                [int(frame_width*0.3), int(frame_height*0.7)]
            ], np.int32)
            poly_pts = poly_pts.reshape((-1, 1, 2))
            
            # Eco-Mode
            if eco_mode and frame_count % 2 == 0:
                detections = []
            else:
                detections = st.session_state.detector.detect(frame)
                
            tracks = st.session_state.tracker.update(detections, frame)

            for track in tracks:
                if not track.is_confirmed():
                    continue
                
                track_id = track.track_id
                ltrb = track.to_ltrb()
                x1, y1, x2, y2 = map(int, ltrb)
                center_y = int((y1 + y2) / 2)
                center_x = int((x1 + x2) / 2)

                # Check if inside polygon
                is_inside = cv2.pointPolygonTest(poly_pts, (center_x, center_y), False) >= 0

                if track_id in st.session_state.in_zone_status:
                    prev_inside = st.session_state.in_zone_status[track_id]
                    
                    event = None
                    if not prev_inside and is_inside:
                        event = "Entered Zone"
                        st.session_state.enter_count += 1
                        st.session_state.last_cross_time = time.time()
                    elif prev_inside and not is_inside:
                        event = "Exited Zone"
                        st.session_state.exit_count += 1
                        st.session_state.last_cross_time = time.time()
                        
                    if event:
                        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                        with open(csv_file, mode='a', newline='') as f:
                            writer = csv.writer(f)
                            writer.writerow([timestamp, track_id, "person", event])
                
                st.session_state.in_zone_status[track_id] = is_inside

                # Draw bounding box and ID
                color = (0, 255, 0) if is_inside else (255, 0, 0)
                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(frame, f"ID: {track_id}", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
                cv2.circle(frame, (center_x, center_y), 4, (0, 0, 255), -1)

            # Draw Polygon
            poly_color = (0, 0, 255) # Red default
            if time.time() - st.session_state.last_cross_time < 0.3:
                poly_color = (0, 255, 0) # Green flash
            cv2.polylines(frame, [poly_pts], isClosed=True, color=poly_color, thickness=2)

            # Feedback
            cv2.putText(frame, f"Entered: {st.session_state.enter_count}", (10, 70), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 0, 0), 2)
            cv2.putText(frame, f"Exited: {st.session_state.exit_count}", (10, 110), cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 0, 0), 2)
            if time.time() - st.session_state.last_cross_time < 0.5:
                cv2.putText(frame, "Log Saved!", (10, 150), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)

            current_time = time.time()
            fps = 1 / (current_time - prev_time) if current_time != prev_time else 0
            prev_time = current_time
            cv2.putText(frame, f"FPS: {int(fps)}", (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)

            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            frame_placeholder.image(frame_rgb, channels="RGB")

            # Update stats UI every 10 frames
            if frame_count % 10 == 0:
                try:
                    df = pd.read_csv(csv_file)
                    entered = len(df[df["Event"] == "Entered Zone"])
                    exited = len(df[df["Event"] == "Exited Zone"])
                    
                    with metric_placeholder.container():
                        col_a, col_b = st.columns(2)
                        col_a.metric("Entered", entered)
                        col_b.metric("Exited", exited)
                    
                    if not df.empty:
                        df['Time'] = pd.to_datetime(df['Timestamp']).dt.floor('Min')
                        counts = df.groupby(['Time', 'Event']).size().unstack(fill_value=0)
                        chart_placeholder.line_chart(counts)
                except Exception:
                    pass

if __name__ == "__main__":
    main()
