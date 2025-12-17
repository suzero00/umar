from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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

projects = {}  # хранилище(временное пока что)


@app.post("/save")
def save_project(project: Project):
    projects[project.name] = project.blocks
    return {"status": "saved"}


@app.get("/load/{name}")
def load_project(name: str):
    if name not in projects:
        raise HTTPException(404, "Проект не найден")
    return {"blocks": projects[name]}


@app.get("/")
def root():
    return {"status": "OK"}
