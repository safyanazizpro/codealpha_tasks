from ultralytics import YOLO
import cv2

# Load the smallest, fastest YOLO model
model = YOLO("yolov8n.pt")

# Open the webcam (0 is usually the built-in camera)
cap = cv2.VideoCapture(0)

while cap.isOpened():
    success, frame = cap.read()
    if success:
        # Run YOLO detection on the frame
        results = model(frame)

        # Draw the results on the frame
        annotated_frame = results[0].plot()

        # Show the window
        cv2.imshow("YOLOv8 Real-Time Test", annotated_frame)

        # Break the loop if 'q' is pressed
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break
    else:
        break

cap.release()
cv2.destroyAllWindows()