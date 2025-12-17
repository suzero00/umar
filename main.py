import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Project(BaseModel):
    name: str
    blocks: list

projects = {}

app.mount("/static", StaticFiles(directory="templates"), name="static")

@app.get("/")
def root():
    return FileResponse("templates/index.html")

@app.post("/save")
def save_project(project: Project):
    projects[project.name] = project.blocks
    return {"status": "saved"}

@app.get("/load/{name}")
def load_project(name: str):
    if name not in projects:
        raise HTTPException(404, "Проект не найден")
    return {"blocks": projects[name]}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
