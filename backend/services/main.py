from google.generativeai import list_models
import google.generativeai as genai

genai.configure(api_key="AIzaSyAoo1jom6I8Ne_V9YTSvqcAYUDvH49O9z8")

for m in genai.list_models():
    print(m.name)