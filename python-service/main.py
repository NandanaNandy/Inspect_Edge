from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from detector import analyze_image
import uvicorn

app = FastAPI(title="InspectEdge Damage Detection")

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.get("/")
def root():
    return {"status": "Damage Detection Service Running", "model": "YOLOv8n"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/detect")
async def detect(file: UploadFile = File(...), side: str = Form(default="UNKNOWN")):
    image_bytes = await file.read()
    return analyze_image(image_bytes, side.upper())

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
