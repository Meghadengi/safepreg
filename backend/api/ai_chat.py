# AI Chat Integration with OpenRouter
import requests
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import os

# OpenRouter API Configuration
OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY"  # Replace with your actual OpenRouter API key
OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"

# Available AI Models
AI_MODELS = {
    "deepseek": "deepseek/deepseek-chat-v3.1:free",
    "gpt": "openai/gpt-oss-20b:free",
}


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_chat(request):
    """
    AI Chat endpoint - supports DeepSeek and ChatGPT
    
    Request body:
    {
        "message": "Your question here",
        "model": "deepseek" or "gpt",
        "conversation_history": [
            {"role": "user", "content": "previous message"},
            {"role": "assistant", "content": "previous response"}
        ]
    }
    """
    try:
        # Get request data
        message = request.data.get('message')
        model_type = request.data.get('model', 'deepseek')
        conversation_history = request.data.get('conversation_history', [])
        
        # Validate input
        if not message:
            return Response(
                {'error': 'Message is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if model_type not in AI_MODELS:
            return Response(
                {'error': f'Invalid model. Choose from: {list(AI_MODELS.keys())}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Build messages array
        messages = conversation_history + [
            {
                "role": "user",
                "content": message
            }
        ]
        
        # Prepare request to OpenRouter
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "SafePreg AI Assistant",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": AI_MODELS[model_type],
            "messages": messages
        }
        
        # Make request to OpenRouter
        response = requests.post(
            OPENROUTER_API_URL,
            headers=headers,
            json=payload,
            timeout=30
        )
        
        # Check response
        if response.status_code == 200:
            data = response.json()
            ai_response = data['choices'][0]['message']['content']
            
            return Response({
                'success': True,
                'response': ai_response,
                'model': model_type,
                'model_name': AI_MODELS[model_type]
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': 'AI service error',
                'details': response.text
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
    except requests.exceptions.Timeout:
        return Response(
            {'error': 'Request timeout. Please try again.'},
            status=status.HTTP_504_GATEWAY_TIMEOUT
        )
    except requests.exceptions.RequestException as e:
        return Response(
            {'error': f'Network error: {str(e)}'},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )
    except Exception as e:
        return Response(
            {'error': f'Server error: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_ai_models(request):
    """
    Get available AI models
    """
    return Response({
        'models': [
            {
                'id': 'deepseek',
                'name': 'DeepSeek Chat v3.1',
                'description': 'Advanced AI model for general conversations',
                'model_id': AI_MODELS['deepseek']
            },
            {
                'id': 'gpt',
                'name': 'ChatGPT OSS 20B',
                'description': 'OpenAI GPT model for various tasks',
                'model_id': AI_MODELS['gpt']
            }
        ]
    }, status=status.HTTP_200_OK)
