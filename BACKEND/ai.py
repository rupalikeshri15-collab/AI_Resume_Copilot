import os
import json
from openai import OpenAI
from dotenv import load_dotenv

# Apni API key yahan dalein (purani key leak ho gayi hai, Groq console se nayi generate kar lein)
url = "https://" + "api." + "groq.com" + "/openai/v1"
client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url=url
)


def analyzer_resume(resume_text, user_goal):
    prompt = f"""
    You are a senior software engineer and hiring manager. Evaluate the resume based on the user's goal.
    User goal: {user_goal}

    STRICT RULES:
    - Extract only relevant skills for the goal
    - Remove irrelevant tools (except for backend, etc.)
    - Identify real gaps
    - Generate a roadmap only for missing fields
    - Make output DIFFERENT based on goal

    Return only JSON:
    {{
        "skills": [],
        "missing_skills": [],
        "roadmap": [],
        "interview_questions": []
    }}

    Resume:
    {resume_text}
    """

    try:
        response = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            temperature=0.3,
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": prompt}
            ]
        )
        content = response.choices[0].message.content.strip()
        start = content.find("{")
        end = content.rfind("}") + 1
        return json.loads(content[start:end])

    except Exception as e:
        return {
            "skills": [],
            "missing_skills": [],
            "roadmap": [],
            "interview_questions": [],
            "error": str(e)
        }

if __name__ == "__main__":
    sample_resume = "Skills: Python, SQL, Git. Built a basic calculator app."
    result = analyzer_resume(sample_resume, "Python Backend Developer")
    print(json.dumps(result, indent=2))
