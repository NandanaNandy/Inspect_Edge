from ultralytics import YOLO
from PIL import Image
import io

model = YOLO("yolov8n.pt")  # Downloads automatically on first run

def analyze_image(image_bytes: bytes, side: str) -> dict:
    try:
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        results = model(image, verbose=False)
        detections = []
        for result in results:
            for box in result.boxes:
                conf  = float(box.conf[0])
                cls   = int(box.cls[0])
                label = model.names[cls]
                detections.append({"label": label, "confidence": conf})
        return classify(detections, side)
    except Exception as e:
        return {"side": side, "damage_type": "NONE", "confidence": 0.0, "description": f"Error: {e}"}

def classify(detections, side):
    if not detections:
        return {"side": side, "damage_type": "NONE", "confidence": 0.99, "description": "No damage detected"}
    top = max(detections, key=lambda x: x["confidence"])
    conf = top["confidence"]
    if conf > 0.80:
        return {"side": side, "damage_type": "MAJOR_DAMAGE", "confidence": conf,
                "description": f"Major damage detected ({conf:.0%})"}
    elif conf > 0.50:
        return {"side": side, "damage_type": "MINOR_DAMAGE", "confidence": conf,
                "description": f"Minor damage detected ({conf:.0%})"}
    else:
        return {"side": side, "damage_type": "NONE", "confidence": conf,
                "description": f"No significant damage ({conf:.0%})"}
