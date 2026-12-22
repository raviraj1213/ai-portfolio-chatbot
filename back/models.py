from pydantic import BaseModel, Field


class Project(BaseModel):
    name: str
    description: str
    tech: list[str] = Field(default_factory=list)
    challenges: str = ""


class Candidate(BaseModel):
    name: str
    education: str
    cgpa: float
    skills: list[str]
    projects: list[Project]
    experience: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    social_links: dict[str, str] = Field(default_factory=dict)


class ChatRequest(BaseModel):
    session_id: str = Field(min_length=8, max_length=64)
    message: str = Field(min_length=1, max_length=8000)
    job_description: str = Field(default="", max_length=8000)
