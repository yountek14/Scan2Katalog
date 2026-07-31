from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, SystemMessage
from config import OPENAI_API_KEY, OPENAI_BASE_URL, MODEL_NAME
from agent.prompts import SYSTEM_PROMPT
from agent.tools.catalogo_tools import BuscarProductoTool
from agent.tools.portal_tools import (
    VerCarritoTool, AgregarAlCarritoTool,
    EliminarDelCarritoTool, EnviarAPortalEsikaTool,
)


def create_agent():
    llm = ChatOpenAI(
        api_key=OPENAI_API_KEY,
        base_url=OPENAI_BASE_URL,
        model=MODEL_NAME,
        temperature=0.3,
    )

    tools = [
        BuscarProductoTool(),
        VerCarritoTool(),
        AgregarAlCarritoTool(),
        EliminarDelCarritoTool(),
        EnviarAPortalEsikaTool(),
    ]

    llm_with_tools = llm.bind_tools(tools)
    return llm_with_tools, tools


def chat(history: list, user_message: str) -> str:
    llm, tools = create_agent()
    tool_map = {t.name: t for t in tools}

    messages = [SystemMessage(content=SYSTEM_PROMPT)]
    for h in history[-20:]:
        role = h.get("role", "user")
        content = h.get("content", "")
        if role == "user":
            messages.append(HumanMessage(content=content))
        else:
            from langchain_core.messages import AIMessage
            messages.append(AIMessage(content=content))
    messages.append(HumanMessage(content=user_message))

    response = llm.invoke(messages)

    if hasattr(response, "tool_calls") and response.tool_calls:
        messages.append(response)
        for tc in response.tool_calls:
            tool_name = tc["name"]
            tool_args = tc["args"]
            if tool_name in tool_map:
                try:
                    result = tool_map[tool_name]._run(**tool_args)
                    from langchain_core.messages import ToolMessage
                    messages.append(ToolMessage(content=str(result), tool_call_id=tc["id"]))
                except Exception as e:
                    from langchain_core.messages import ToolMessage
                    messages.append(ToolMessage(content=f"Error: {e}", tool_call_id=tc["id"]))

        final_response = llm.invoke(messages)
        return final_response.content

    return response.content
