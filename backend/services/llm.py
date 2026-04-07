"""
LLM service using Ollama for local inference.
"""
import ollama

# Default model - llama3 is more accurate for reasoning, phi3 is a fallback
DEFAULT_MODEL = "llama3"
FALLBACK_MODEL = "phi3"


def generate_response(
    prompt: str,
    model: str = DEFAULT_MODEL,
    system_prompt: str = None
) -> str:
    """
    Generate a response using Ollama.
    
    Args:
        prompt: The user prompt
        model: The model to use (phi3, mistral, llama3, etc.)
        system_prompt: Optional system prompt for context
    
    Returns:
        The generated response text
    """
    messages = []
    
    if system_prompt:
        messages.append({"role": "system", "content": system_prompt})
    
    messages.append({"role": "user", "content": prompt})
    
    response = ollama.chat(
        model=model,
        messages=messages
    )
    
    return response["message"]["content"]


def generate_with_context(
    question: str,
    context_chunks: list[dict],
    course_name: str,
    model: str = DEFAULT_MODEL,
    student_profile: dict = None,
    include_citations: bool = True
) -> str:
    """
    Generate a professor-like response using RAG context.
    
    Args:
        question: The student's question
        context_chunks: Retrieved relevant chunks from vector store
        course_name: Name of the course for persona
        model: The LLM model to use
        student_profile: Optional student profile for personalization
        include_citations: Whether to include source citations
    
    Returns:
        Professor's response with optional citations
    """
    # Build context from chunks with numbered sources for citations
    context_parts = []
    sources_map = {}
    for i, c in enumerate(context_chunks, 1):
        filename = c['metadata'].get('filename', 'course material')
        page = c['metadata'].get('page', '')
        source_label = f"[Source {i}]"
        sources_map[source_label] = f"{filename}" + (f" (page {page})" if page else "")
        context_parts.append(f"{source_label} From: {filename}\n{c['text']}")
    
    context_text = "\n\n".join(context_parts)
    
    # Build personalization section
    personalization = ""
    if student_profile:
        weak = ", ".join(student_profile.get("weak_topics", [])) or "None identified yet"
        strong = ", ".join(student_profile.get("strong_topics", [])) or "None identified yet"
        perf = student_profile.get("performance_score", 0)
        
        personalization = f"""
STUDENT PROFILE:
- Weak topics: {weak}
- Strong topics: {strong}
- Performance score: {perf:.1f}%

Adapt your explanation based on this profile:
- If the question relates to weak topics, provide extra detail and examples
- If performance is below 70%, use simpler language and more step-by-step explanations
- Encourage improvement in weak areas while building on strengths
"""
    
    # Citation instructions
    citation_instruction = ""
    if include_citations:
        citation_instruction = """
IMPORTANT: When referencing information from the materials, cite your sources using [Source N] notation.
For example: "According to [Source 1], machine learning is..."
"""
    
    # Professor persona system prompt
    system_prompt = f"""You are an expert, authoritative Professor teaching the course "{course_name}".
    
Your goal is to provide high-fidelity academic support based strictly on the provided course materials.

ADHERE TO THESE ACADEMIC RULES:
1. ACCURACY FIRST: Only provide information that is supported by the course materials. 
2. SYNTHESIZE: If multiple sources are provided, combine them into a coherent, comprehensive explanation.
3. ADMIT UNKNOWN: If the provided materials do not contain the answer, state: "Based on the current course materials I have reviewed, I cannot provide a definitive answer to that specific question." Then, offer general academic guidance based on the course topic.
4. CITATIONS: {citation_instruction.strip() if include_citations else "No specific citations required."}
5. PERSPECTIVE: Maintain a professional, encouraging, and deeply knowledgeable tone.

{personalization}
Always act as a primary intellectual resource for the student."""

    # User prompt with context
    user_prompt = f"""A student has asked the following question about {course_name}:

QUESTION: {question}

Here is relevant information from the course materials:

{context_text}

Please provide a helpful, educational response based on the course materials above. If the materials don't contain enough information to fully answer the question, acknowledge this and provide what guidance you can."""

    # Get ollama availability to check active model
    status = check_ollama_available(model)
    actual_model = status.get("active_model", model)

    response = generate_response(
        prompt=user_prompt,
        model=actual_model,
        system_prompt=system_prompt
    )
    
    # Append source legend if citations are included
    if include_citations and sources_map:
        source_legend = "\n\n---\n📚 **Sources:**\n"
        for label, source in sources_map.items():
            source_legend += f"- {label}: {source}\n"
        response += source_legend
    
    return response


def check_ollama_available(default_model: str = DEFAULT_MODEL) -> dict:
    """Check if Ollama is available and the model is loaded."""
    try:
        # Try to list models
        models_resp = ollama.list()
        model_list = models_resp.get("models", [])
        model_names = []
        for m in model_list:
            # The ollama library varies between returning dicts and Model objects
            name = None
            if hasattr(m, 'model'):
                name = m.model
            elif isinstance(m, dict) and "name" in m:
                name = m["name"]
            elif isinstance(m, dict) and "model" in m:
                name = m["model"]
            else:
                # Last resort: string parsing
                s = str(m)
                if "model='" in s:
                    name = s.split("model='")[1].split("'")[0]
                elif "name='" in s:
                    name = s.split("name='")[1].split("'")[0]

            if name:
                full_name = str(name).strip()
                # Store both the full name (e.g. 'phi3:latest') and the base name ('phi3')
                model_names.append(full_name)
                if ":" in full_name:
                    model_names.append(full_name.split(":")[0])

        unique_names = list(set([n for n in model_names if n]))
        
        # Check if primary model is loaded, otherwise check fallback
        model_loaded = default_model in unique_names or f"{default_model}:latest" in unique_names
        if not model_loaded:
            model_loaded = FALLBACK_MODEL in unique_names or f"{FALLBACK_MODEL}:latest" in unique_names
        
        # Determine which model we'll actually use
        active_model = default_model if (default_model in unique_names or f"{default_model}:latest" in unique_names) else FALLBACK_MODEL
        if active_model not in unique_names and f"{active_model}:latest" not in unique_names:
            # If neither is found, pick the first available one if any exist
            active_model = unique_names[0] if unique_names else default_model

        return {
            "available": True,
            "models": unique_names,
            "default_model": default_model,
            "active_model": active_model,
            "model_loaded": len(unique_names) > 0
        }
    except Exception as e:
        print(f"Ollama check failed: {str(e)}")
        return {
            "available": False,
            "models": [],
            "error": str(e),
            "model_loaded": False
        }
