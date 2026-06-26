from rest_framework import serializers
from .models import College, Course, Facility, GalleryMedia, Cutoff, CollegeStudent, ProblemReport, ProblemMedia
from django.db.models import Avg

class CollegeStudentSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    branch_degree_type = serializers.CharField(source='branch.degree_type', read_only=True)

    class Meta:
        model = CollegeStudent
        fields = ['id', 'college', 'first_name', 'middle_name', 'last_name', 'branch', 'branch_name', 'branch_degree_type', 'year_of_admission', 'year_of_passout']

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'college', 'degree_type', 'name', 'fee', 'duration', 'established_year', 'average_package', 'number_of_students']

class FacilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Facility
        fields = ['id', 'name', 'icon']

class CutoffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cutoff
        fields = ['id', 'college', 'course', 'year', 'caste', 'score']

class GalleryMediaSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = GalleryMedia
        fields = ['id', 'college', 'category', 'file', 'file_url', 'media_type', 'title', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at', 'file_url']

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None

class CollegeSerializer(serializers.ModelSerializer):
    courses = CourseSerializer(many=True, read_only=True)
    facilities = FacilitySerializer(many=True, read_only=True)
    gallery_media = GalleryMediaSerializer(many=True, read_only=True)
    cutoffs = CutoffSerializer(many=True, read_only=True)
    review_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = College
        fields = ['id', 'name', 'location', 'description', 'established_year', 'website', 'image', 'courses', 'facilities', 'gallery_media', 'cutoffs', 'review_count', 'average_rating', 'placement_description', 'average_package', 'highest_package', 'hostel_available', 'hostel_fees', 'bus_available', 'mission', 'vision']

    def get_review_count(self, obj):
        return obj.reviews.count()

    def get_average_rating(self, obj):
        avg = obj.reviews.aggregate(Avg('rating'))['rating__avg']
        return round(avg, 1) if avg else 0.0

class ProblemMediaSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = ProblemMedia
        fields = ['id', 'file', 'file_url', 'file_type', 'is_resolution', 'created_at']
        read_only_fields = ['id', 'file_url', 'created_at']

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None

class ProblemReportSerializer(serializers.ModelSerializer):
    media = ProblemMediaSerializer(many=True, read_only=True)
    student_name = serializers.SerializerMethodField()
    college_name = serializers.CharField(source='college.name', read_only=True)

    class Meta:
        model = ProblemReport
        fields = [
            'id', 'college', 'college_name', 'user', 'student_name', 
            'problem_type', 'description', 'is_anonymous', 'status', 
            'media', 'action_description', 'created_at', 'resolved_at'
        ]
        read_only_fields = ['id', 'user', 'status', 'media', 'created_at', 'resolved_at']

    def get_student_name(self, obj):
        if obj.is_anonymous:
            return "Anonymous User"
        try:
            profile = obj.user.student_profile
            if profile.first_name:
                middle = f" {profile.middle_name}" if profile.middle_name else ""
                last = f" {profile.last_name}" if profile.last_name else ""
                return f"{profile.first_name}{middle}{last}"
        except Exception:
            pass
        return obj.user.username

    def validate(self, data):
        request = self.context.get('request')
        if request and request.method == 'POST':
            files = request.FILES.getlist('attachments')
            if not files:
                files = []
                for key in request.FILES:
                    files.extend(request.FILES.getlist(key))

            if files:
                images_count = 0
                videos_count = 0
                for f in files:
                    content_type = getattr(f, 'content_type', '')
                    filename = getattr(f, 'name', '').lower()
                    
                    is_image = content_type.startswith('image/') or filename.endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp'))
                    is_video = content_type.startswith('video/') or filename.endswith(('.mp4', '.mkv', '.mov', '.avi', '.3gp'))
                    
                    if is_image:
                        images_count += 1
                    elif is_video:
                        videos_count += 1
                    else:
                        raise serializers.ValidationError({"attachments": "Unsupported file format. Please upload images or videos only."})
                
                if images_count > 0 and videos_count > 0:
                    raise serializers.ValidationError({"attachments": "You can upload either photos OR a video, not both."})
                if images_count > 3:
                    raise serializers.ValidationError({"attachments": "You can upload a maximum of 3 photos."})
                if videos_count > 1:
                    raise serializers.ValidationError({"attachments": "You can upload a maximum of 1 video."})
        return data

