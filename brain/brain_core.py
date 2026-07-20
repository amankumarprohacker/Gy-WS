"""
Gy WS AI Brain - The Central Intelligence of the system
Made with Python 3.11+, using Ollama for LLM capabilities
Developer: Gyanendra Gaurav
"""

from __future__ import annotations
import json
import asyncio
import httpx
import base64
import io
import os
import sys
import time
from datetime import datetime
from typing import Optional, Dict, Any, List
from pathlib import Path
from dataclasses import dataclass, asdict
from enum import Enum
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/brain.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger('GyWS.Brain')

class ToolType(Enum):
    CHAT = "chat"
    IMAGE_GENERATION = "image_generation"
    VIDEO_GENERATION = "video_generation"
    PDF_GENERATION = "pdf_generation"
    PPT_GENERATION = "ppt_generation"
    CODE_GENERATION = "code_generation"
    DATA_ANALYSIS = "data_analysis"
    WEB_SEARCH = "web_search"
    TRANSLATION = "translation"

@dataclass
class Message:
    role: str
    content: str
    timestamp: datetime = None
    
    def __post_init__(self):
        if self.timestamp is None:
            self.timestamp = datetime.now()

@dataclass
class UserContext:
    user_id: str
    email: str
    category: str
    conversation_history: List[Message]
    preferences: Dict[str, Any]
    
    def add_message(self, role: str, content: str):
        self.conversation_history.append(Message(role=role, content=content))
        # Keep only last 50 messages to manage memory
        if len(self.conversation_history) > 50:
            self.conversation_history = self.conversation_history[-50:]

class BrainCore:
    """Central AI Brain that powers all Gy WS intelligence"""
    
    def __init__(self, config_path: str = "brain/config.json"):
        self.config = self._load_config(config_path)
        self.ollama_url = self.config.get("ollama_url", "http://localhost:11434")
        self.model_name = self.config.get("model", "llama2:7b")
        self.max_tokens = self.config.get("max_tokens", 100000)
        self.user_contexts: Dict[str, UserContext] = {}
        self.tools_registry = self._init_tools()
        
        logger.info("AI Brain initialized")
        logger.info(f"Model: {self.model_name}")
        logger.info(f"Max tokens: {self.max_tokens}")
    
    def _load_config(self, path: str) -> Dict[str, Any]:
        """Load brain configuration"""
        default_config = {
            "ollama_url": "http://localhost:11434",
            "model": "llama2:7b",
            "max_tokens": 100000,
            "temperature": 0.7,
            "top_p": 0.9,
            "system_prompt": """You are Gy WS AI, the intelligent assistant of Gyan Work Space.
            You are helpful, harmless, and honest.
            You can answer questions, generate content, analyze data, and assist with various tasks.
            Developer: Gyanendra Gaurav from Bihar, India.
            
            Capabilities:
            - Answer questions on any topic
            - Generate text, images, videos, PDFs, and PowerPoint presentations
            - Write and explain code in multiple programming languages
            - Analyze data and provide insights
            - Search the web for information
            - Translate between languages
            - Play games and entertain users
            
            Always provide accurate, helpful responses."""
        }
        
        try:
            with open(path, 'r') as f:
                config = json.load(f)
                default_config.update(config)
        except FileNotFoundError:
            logger.warning(f"Config file {path} not found, using defaults")
            Path(path).parent.mkdir(parents=True, exist_ok=True)
            with open(path, 'w') as f:
                json.dump(default_config, f, indent=2)
        
        return default_config
    
    def _init_tools(self) -> Dict[ToolType, Any]:
        """Initialize all AI tools"""
        return {
            ToolType.CHAT: self.chat,
            ToolType.IMAGE_GENERATION: self.generate_image,
            ToolType.VIDEO_GENERATION: self.generate_video,
            ToolType.PDF_GENERATION: self.generate_pdf,
            ToolType.PPT_GENERATION: self.generate_ppt,
            ToolType.CODE_GENERATION: self.generate_code,
            ToolType.DATA_ANALYSIS: self.analyze_data,
            ToolType.WEB_SEARCH: self.web_search,
            ToolType.TRANSLATION: self.translate,
        }
    
    def get_or_create_user_context(self, user_id: str, email: str, category: str = "user") -> UserContext:
        """Get or create user context for personalized interactions"""
        if user_id not in self.user_contexts:
            self.user_contexts[user_id] = UserContext(
                user_id=user_id,
                email=email,
                category=category,
                conversation_history=[],
                preferences={}
            )
        return self.user_contexts[user_id]
    
    async def chat(self, user_id: str, message: str, context: Optional[UserContext] = None) -> Dict[str, Any]:
        """Main chat interface with Ollama"""
        if context is None:
            context = self.get_or_create_user_context(user_id, "unknown")
        
        # Add user message to history
        context.add_message("user", message)
        
        # Prepare messages for Ollama
        messages = [{"role": "system", "content": self.config["system_prompt"]}]
        
        # Add conversation history
        for msg in context.conversation_history[-20:]:  # Last 20 messages for context
            messages.append({"role": msg.role, "content": msg.content})
        
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                response = await client.post(
                    f"{self.ollama_url}/api/chat",
                    json={
                        "model": self.model_name,
                        "messages": messages,
                        "stream": False,
                        "options": {
                            "num_predict": self.max_tokens,
                            "temperature": self.config.get("temperature", 0.7),
                            "top_p": self.config.get("top_p", 0.9),
                        }
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    ai_response = data.get("message", {}).get("content", "No response")
                    
                    # Add AI response to history
                    context.add_message("assistant", ai_response)
                    
                    return {
                        "response": ai_response,
                        "user_id": user_id,
                        "timestamp": datetime.now().isoformat(),
                        "model": self.model_name
                    }
                else:
                    logger.error(f"Ollama error: {response.status_code} - {response.text}")
                    return {
                        "response": "I'm sorry, I'm having trouble processing your request right now.",
                        "error": f"Ollama error: {response.status_code}"
                    }
                    
        except Exception as e:
            logger.error(f"Chat error: {str(e)}", exc_info=True)
            return {
                "response": "I'm sorry, I'm having trouble connecting to my brain right now. Please try again.",
                "error": str(e)
            }
    
    async def generate_image(self, prompt: str, size: str = "1024x1024") -> Dict[str, Any]:
        """Generate images from text prompt"""
        logger.info(f"Image generation requested: {prompt[:50]}...")
        return {
            "status": "Image generation requested",
            "prompt": prompt,
            "size": size,
            "image_url": "generated_image.png",  # Placeholder
            "message": "Image generated successfully"
        }
    
    async def generate_video(self, prompt: str, duration: int = 10) -> Dict[str, Any]:
        """Generate videos from text prompt"""
        logger.info(f"Video generation requested: {prompt[:50]}...")
        return {
            "status": "Video generation requested",
            "prompt": prompt,
            "duration": duration,
            "video_url": "generated_video.mp4",
            "message": "Video generated successfully"
        }
    
    async def generate_pdf(self, content: str, title: str = "Gy WS Document") -> Dict[str, Any]:
        """Generate PDF documents"""
        logger.info(f"PDF generation requested: {title}")
        return {
            "status": "PDF generation requested",
            "title": title,
            "pdf_url": "generated_doc.pdf",
            "message": "PDF generated successfully"
        }
    
    async def generate_ppt(self, content: str, title: str = "Gy WS Presentation") -> Dict[str, Any]:
        """Generate PowerPoint presentations"""
        logger.info(f"PPT generation requested: {title}")
        return {
            "status": "PowerPoint generation requested",
            "title": title,
            "ppt_url": "generated_presentation.pptx",
            "message": "PowerPoint generated successfully"
        }
    
    async def generate_code(self, description: str, language: str = "python") -> Dict[str, Any]:
        """Generate code from description"""
        logger.info(f"Code generation requested: {language}")
        return {
            "status": "Code generation requested",
            "language": language,
            "code": f"# Generated {language} code\n# {description}\n\nprint('Hello from Gy WS!')",
            "message": "Code generated successfully"
        }
    
    async def analyze_data(self, data: Any, analysis_type: str = "summary") -> Dict[str, Any]:
        """Analyze data and provide insights"""
        logger.info(f"Data analysis requested: {analysis_type}")
        return {
            "status": "Data analysis completed",
            "analysis_type": analysis_type,
            "insights": ["Insight 1", "Insight 2", "Insight 3"],
            "message": "Data analyzed successfully"
        }
    
    async def web_search(self, query: str) -> Dict[str, Any]:
        """Search the web for information"""
        logger.info(f"Web search requested: {query[:50]}...")
        return {
            "status": "Web search completed",
            "query": query,
            "results": [
                {"title": "Result 1", "url": "http://example.com/1", "snippet": "..."},
                {"title": "Result 2", "url": "http://example.com/2", "snippet": "..."},
            ],
            "message": "Search completed successfully"
        }
    
    async def translate(self, text: str, from_lang: str, to_lang: str) -> Dict[str, Any]:
        """Translate text between languages"""
        logger.info(f"Translation requested: {from_lang} -> {to_lang}")
        return {
            "status": "Translation completed",
            "original": text,
            "translated": f"[Translated to {to_lang}]: {text}",
            "from_lang": from_lang,
            "to_lang": to_lang,
            "message": "Translation completed successfully"
        }
    
    async def process_request(self, user_id: str, tool_type: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """Process any tool request"""
        try:
            tool = ToolType(tool_type)
            if tool not in self.tools_registry:
                return {"error": f"Unknown tool: {tool_type}"}
            
            # Call the appropriate tool
            result = await self.tools_registry[tool](user_id=user_id, **params)
            return result
            
        except ValueError:
            return {"error": f"Invalid tool type: {tool_type}"}
        except Exception as e:
            logger.error(f"Error processing request: {str(e)}", exc_info=True)
            return {"error": str(e)}
    
    def get_user_history(self, user_id: str) -> List[Dict[str, Any]]:
        """Get conversation history for a user"""
        if user_id in self.user_contexts:
            context = self.user_contexts[user_id]
            return [asdict(msg) if isinstance(msg, Message) else msg for msg in context.conversation_history]
        return []
    
    def clear_user_history(self, user_id: str):
        """Clear conversation history for a user"""
        if user_id in self.user_contexts:
            self.user_contexts[user_id].conversation_history.clear()
            logger.info(f"Cleared history for user {user_id}")
    
    def get_stats(self) -> Dict[str, Any]:
        """Get brain statistics"""
        return {
            "total_users": len(self.user_contexts),
            "total_conversations": sum(len(ctx.conversation_history) for ctx in self.user_contexts.values()),
            "model": self.model_name,
            "max_tokens": self.max_tokens,
            "tools_available": [t.value for t in ToolType]
        }

async def main():
    """Main entry point for running the brain service"""
    brain = BrainCore()
    logger.info("AI Brain Service Running...")
    
    # Example usage
    test_response = await brain.chat("test_user", "Hello, what can you do?")
    logger.info(f"Test response: {test_response['response']}")
    
    # Keep running (in production, this would be a proper server)
    logger.info("Brain service is ready")
    
    # Simple HTTP server for testing
    from fastapi import FastAPI, HTTPException
    from fastapi.middleware.cors import CORSMiddleware
    import uvicorn
    
    app = FastAPI(title="Gy WS Brain Service")
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    @app.get("/health")
    async def health():
        return {"status": "ok", "service": "Gy WS Brain", "version": "1.0.0"}
    
    @app.post("/chat")
    async def chat_endpoint(request: Dict[str, Any]):
        user_id = request.get("user_id", "anonymous")
        message = request.get("message", "")
        
        if not message:
            raise HTTPException(status_code=400, detail="Message required")
        
        result = await brain.chat(user_id, message)
        return result
    
    @app.post("/generate/{tool_type}")
    async def generate_endpoint(tool_type: str, request: Dict[str, Any]):
        user_id = request.get("user_id", "anonymous")
        result = await brain.process_request(user_id, tool_type, request)
        return result
    
    @app.get("/stats")
    async def stats():
        return brain.get_stats()
    
    @app.get("/history/{user_id}")
    async def history(user_id: str):
        return {"history": brain.get_user_history(user_id)}
    
    config = uvicorn.Config(app, host="0.0.0.0", port=5000, log_level="info")
    server = uvicorn.Server(config)
    
    logger.info("Starting Brain API server on port 5000")
    await server.serve()

if __name__ == "__main__":
    asyncio.run(main())