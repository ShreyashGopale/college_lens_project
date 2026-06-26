from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from .models import College, GalleryMedia, Cutoff, Course
from .serializers import CollegeSerializer, GalleryMediaSerializer, CutoffSerializer, CourseSerializer


class CollegeViewSet(viewsets.ModelViewSet):
    queryset = College.objects.all()
    serializer_class = CollegeSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'location', 'courses__name', 'courses__degree_type']

    def perform_create(self, serializer):
        college = serializer.save()
        user = self.request.user
        if user.is_authenticated and user.role == 'college_admin':
            # Create the profile linking user to this college
            from users.models import CollegeAdminProfile
            CollegeAdminProfile.objects.create(user=user, college=college)

    @action(detail=False, methods=['get'])
    def top_rated(self, request):
        # Placeholder for top rated logic - currently returning first 5
        # In future, this will aggregate reviews
        colleges = College.objects.all()[:5]
        serializer = self.get_serializer(colleges, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def by_location(self, request):
        location = request.query_params.get('location')
        if location:
            colleges = College.objects.filter(location__icontains=location)
            serializer = self.get_serializer(colleges, many=True)
            return Response(serializer.data)
        return Response([])

    @action(detail=False, methods=['get'])
    def by_type(self, request):
        # Placeholder if we add college type (Engineering, Medical, etc.)
        return Response([])


class GalleryMediaViewSet(viewsets.ModelViewSet):
    serializer_class = GalleryMediaSerializer
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        queryset = GalleryMedia.objects.all().order_by('-uploaded_at')
        college_id = self.request.query_params.get('college')
        category = self.request.query_params.get('category')
        if college_id:
            queryset = queryset.filter(college_id=college_id)
        if category:
            queryset = queryset.filter(category=category)
        return queryset

    def perform_create(self, serializer):
        # Auto-detect media type from file extension
        file = self.request.FILES.get('file')
        media_type = 'photo'
        if file:
            name = file.name.lower()
            if name.endswith(('.mp4', '.mov', '.avi', '.webm', '.mkv')):
                media_type = 'video'
        serializer.save(media_type=media_type)

class CutoffViewSet(viewsets.ModelViewSet):
    serializer_class = CutoffSerializer
    
    def get_queryset(self):
        queryset = Cutoff.objects.all()
        college_id = self.request.query_params.get('college')
        if college_id:
            queryset = queryset.filter(college_id=college_id)
        return queryset

class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer
    
    def get_queryset(self):
        queryset = Course.objects.all()
        college_id = self.request.query_params.get('college')
        if college_id:
            queryset = queryset.filter(college_id=college_id)
        return queryset

from .models import CollegeStudent
from .serializers import CollegeStudentSerializer

class CollegeStudentViewSet(viewsets.ModelViewSet):
    serializer_class = CollegeStudentSerializer

    def get_queryset(self):
        queryset = CollegeStudent.objects.all()
        college_id = self.request.query_params.get('college')
        if college_id:
            queryset = queryset.filter(college_id=college_id)
        return queryset

from rest_framework.permissions import IsAuthenticated
from rest_framework import serializers
from .models import ProblemReport, ProblemMedia
from .serializers import ProblemReportSerializer

class ProblemReportViewSet(viewsets.ModelViewSet):
    serializer_class = ProblemReportSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'college_admin':
            try:
                college = user.college_profile.college
                return ProblemReport.objects.filter(college=college).order_by('-created_at')
            except Exception:
                return ProblemReport.objects.none()
        elif user.role == 'student':
            try:
                college = user.student_profile.college
                return ProblemReport.objects.filter(college=college).order_by('-created_at')
            except Exception:
                return ProblemReport.objects.none()
        return ProblemReport.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != 'student':
            raise serializers.ValidationError("Only students can report problems.")
            
        try:
            college = user.student_profile.college
            if not college:
                raise serializers.ValidationError("You must be associated with a college to report a problem.")
        except Exception:
            raise serializers.ValidationError("You must be associated with a college to report a problem.")
            
        problem = serializer.save(user=user, college=college, status='pending')
        
        files = self.request.FILES.getlist('attachments')
        if not files:
            for key in self.request.FILES:
                files.extend(self.request.FILES.getlist(key))

        for f in files:
            content_type = getattr(f, 'content_type', '')
            filename = getattr(f, 'name', '').lower()
            
            is_video = content_type.startswith('video/') or filename.endswith(('.mp4', '.mkv', '.mov', '.avi', '.3gp'))
            file_type = 'video' if is_video else 'image'
            
            ProblemMedia.objects.create(
                problem=problem,
                file=f,
                file_type=file_type,
                is_resolution=False
            )

    @action(detail=True, methods=['post'])
    def resolve(self, request, pk=None):
        problem = self.get_object()
        user = request.user
        
        try:
            admin_college = user.college_profile.college
        except Exception:
            return Response({'error': 'You do not have a college profile associated.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if user.role != 'college_admin' or problem.college != admin_college:
            return Response({'error': 'You do not have permission to resolve this problem.'}, status=status.HTTP_403_FORBIDDEN)
            
        action_description = request.data.get('action_description', '').strip()
        if not action_description:
            return Response({'error': 'Please provide details of the action taken.'}, status=status.HTTP_400_BAD_REQUEST)
            
        from django.utils import timezone
        problem.status = 'resolved'
        problem.action_description = action_description
        problem.resolved_at = timezone.now()
        problem.save()
        
        files = request.FILES.getlist('attachments')
        if not files:
            for key in request.FILES:
                files.extend(request.FILES.getlist(key))
                
        for f in files:
            content_type = getattr(f, 'content_type', '')
            filename = getattr(f, 'name', '').lower()
            
            is_video = content_type.startswith('video/') or filename.endswith(('.mp4', '.mkv', '.mov', '.avi', '.3gp'))
            file_type = 'video' if is_video else 'image'
            
            ProblemMedia.objects.create(
                problem=problem,
                file=f,
                file_type=file_type,
                is_resolution=True
            )
            
        serializer = self.get_serializer(problem)
        return Response(serializer.data, status=status.HTTP_200_OK)
