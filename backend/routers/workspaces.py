from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from pydantic import BaseModel
from typing import List, Any
import json
from database import get_db, Workspace, Message

router = APIRouter(prefix="/workspaces", tags=["workspaces"])

class WorkspaceCreate(BaseModel):
    name: str

class WorkspaceResponse(BaseModel):
    id: str
    name: str
    
    class Config:
        orm_mode = True

class MessageResponse(BaseModel):
    id: str
    workspace_id: str
    role: str
    content: Any # Will be parsed JSON for assistant, or string for user
    
    class Config:
        orm_mode = True

@router.post("/", response_model=WorkspaceResponse)
async def create_workspace(ws: WorkspaceCreate, db: AsyncSession = Depends(get_db)):
    db_ws = Workspace(name=ws.name)
    db.add(db_ws)
    await db.commit()
    await db.refresh(db_ws)
    return db_ws

@router.get("/", response_model=List[WorkspaceResponse])
async def get_workspaces(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Workspace).order_by(Workspace.created_at.desc()))
    return result.scalars().all()

@router.get("/{workspace_id}/messages", response_model=List[MessageResponse])
async def get_workspace_messages(workspace_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Message).where(Message.workspace_id == workspace_id).order_by(Message.timestamp.asc()))
    messages = result.scalars().all()
    
    response = []
    for m in messages:
        # Parse content if assistant
        try:
            content_data = json.loads(m.content) if m.role == "assistant" else m.content
        except Exception:
            content_data = m.content
            
        response.append({
            "id": m.id,
            "workspace_id": m.workspace_id,
            "role": m.role,
            "content": content_data
        })
    return response

@router.delete("/{workspace_id}")
async def delete_workspace(workspace_id: str, db: AsyncSession = Depends(get_db)):
    await db.execute(delete(Message).where(Message.workspace_id == workspace_id))
    await db.execute(delete(Workspace).where(Workspace.id == workspace_id))
    await db.commit()
    return {"status": "success"}
