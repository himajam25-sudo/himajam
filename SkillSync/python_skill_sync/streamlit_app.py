import streamlit as st

from model.predict import get_job_recommendations
from chatbot import get_chat_response
from utils.preprocessing import parse_skills_from_form

st.set_page_config(page_title="SkillSync", page_icon="🧠", layout="wide")
st.title("SkillSync — Python Career Assistant")
st.write("Enter your skills and ask the chatbot for career guidance.")

skills_input = st.text_input("Your skills (comma-separated)")

if st.button("Recommend jobs"):
    skills = parse_skills_from_form(skills_input)
    if not skills:
        st.warning("Please enter at least one skill.")
    else:
        recommendations = get_job_recommendations(skills, top=5)
        st.subheader("Recommended jobs")
        for item in recommendations:
            st.markdown(f"### {item['title']} ({item['score']}% fit)")
            st.write(item["recommendation"])
            st.write("**Missing skills:**", ", ".join(item["missing_skills"]) or "None")
            st.write("**Top courses:**", ", ".join(item["courses"]))
            st.write("**Roadmap:**")
            for step in item["roadmap"]:
                st.write(f"- {step}")

chat_input = st.text_area("Ask the AIML chatbot about career advice")
if st.button("Ask SkillSync"):
    if not chat_input.strip():
        st.warning("Please type a question for the chatbot.")
    else:
        reply = get_chat_response(chat_input)
        st.subheader("Chatbot response")
        st.write(reply)
