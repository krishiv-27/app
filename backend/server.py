from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio

load_dotenv()

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LegislativeText(BaseModel):
    text: str

class AnalysisResponse(BaseModel):
    summary: str
    impact_score: int
    key_takeaways: list[str]

@app.get("/api/health")
async def health():
    return {"status": "healthy", "service": "CivicBridge API"}

@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_legislation(data: LegislativeText):
    try:
        if not data.text or len(data.text.strip()) < 10:
            raise HTTPException(status_code=400, detail="Text too short. Please provide at least 10 characters.")
        
        api_key = os.getenv("EMERGENT_LLM_KEY")
        if not api_key:
            raise HTTPException(status_code=500, detail="API key not configured")
        
        # Create chat instance
        chat = LlmChat(
            api_key=api_key,
            session_id="civic-bridge-analysis",
            system_message="""You are a legislative analysis expert. Analyze the provided legislative text and return ONLY a valid JSON object with exactly this structure:
{
  "summary": "A clear, concise 2-3 sentence summary in plain English",
  "impact_score": 7,
  "key_takeaways": ["First key point", "Second key point", "Third key point"]
}

Rules:
- summary: 2-3 sentences maximum, plain English, no jargon
- impact_score: integer from 1-10 (1=minimal impact, 10=major impact)
- key_takeaways: exactly 3-5 bullet points
- Return ONLY the JSON object, no other text
- Use simple language accessible to high school students"""
        ).with_model("openai", "gpt-5.2")
        
        # Create message
        user_message = UserMessage(text=f"Analyze this legislative text:\n\n{data.text}")
        
        # Get response
        response = await chat.send_message(user_message)
        
        # Parse the response
        import json
        try:
            # Clean the response - remove markdown code blocks if present
            clean_response = response.strip()
            if clean_response.startswith("```json"):
                clean_response = clean_response[7:]
            if clean_response.startswith("```"):
                clean_response = clean_response[3:]
            if clean_response.endswith("```"):
                clean_response = clean_response[:-3]
            clean_response = clean_response.strip()
            
            result = json.loads(clean_response)
            
            # Validate structure
            if not all(key in result for key in ["summary", "impact_score", "key_takeaways"]):
                raise ValueError("Missing required fields")
            
            # Ensure impact_score is int and in range
            impact_score = int(result["impact_score"])
            if impact_score < 1 or impact_score > 10:
                impact_score = max(1, min(10, impact_score))
            
            # Ensure key_takeaways is a list
            if not isinstance(result["key_takeaways"], list):
                result["key_takeaways"] = [str(result["key_takeaways"])]
            
            return AnalysisResponse(
                summary=result["summary"],
                impact_score=impact_score,
                key_takeaways=result["key_takeaways"]
            )
            
        except json.JSONDecodeError as e:
            print(f"JSON Parse Error: {e}")
            print(f"Response was: {response}")
            # Fallback response
            return AnalysisResponse(
                summary="The legislative text has been analyzed. Due to formatting issues, a detailed summary could not be generated.",
                impact_score=5,
                key_takeaways=[
                    "Legislative text received and processed",
                    "Please try again with clearer text",
                    "Contact support if issue persists"
                ]
            )
            
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error analyzing legislation: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)