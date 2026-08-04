import os
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.generics import ListAPIView
from .serializers import AnalysisSerializer
from .models import Analysis
from .ml.predict import Predictor
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

predictor = None


def get_predictor():
    global predictor
    if predictor is None:
        # Lazy init so the server can start fast; create on first request
        predictor = Predictor(
            model_path=settings.MODEL_FILE_PATH,
            dataset_dir=settings.DATASET_DIR
        )
    return predictor


class UploadView(APIView):
    @method_decorator(csrf_exempt)
    def post(self, request):
        file_obj = request.FILES.get('file')
        if not file_obj:
            return Response({'detail': 'No file uploaded'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = AnalysisSerializer(data={'image': file_obj})
        if serializer.is_valid():
            instance = serializer.save()
            # Predict
            try:
                result = get_predictor().predict(instance.image.path)
            except Exception as e:
                # If prediction fails, delete saved file record to avoid orphan entries
                try:
                    instance.delete()
                except Exception:
                    pass
                return Response({
                    'detail': 'Prediction failed',
                    'error': str(e)
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            instance.fetal_condition = result.get('Fetal_Condition', 'Unknown')
            instance.growth_status = result.get('Growth_Status', 'Unknown')
            instance.risk_level = result.get('Risk_Level', 'Unknown')
            instance.raw_scores = result.get('Scores', {})
            instance.save()

            return Response({
                'id': instance.id,
                'image': instance.image.url,
                **result
            })
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ReportsView(ListAPIView):
    queryset = Analysis.objects.order_by('-created_at')
    serializer_class = AnalysisSerializer
