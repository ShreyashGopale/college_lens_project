from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CollegeViewSet, GalleryMediaViewSet, CutoffViewSet, CourseViewSet, CollegeStudentViewSet, ProblemReportViewSet

router = DefaultRouter()
router.register(r'courses', CourseViewSet, basename='courses')
router.register(r'gallery', GalleryMediaViewSet, basename='gallery')
router.register(r'cutoffs', CutoffViewSet, basename='cutoffs')
router.register(r'students', CollegeStudentViewSet, basename='students')
router.register(r'problems', ProblemReportViewSet, basename='problems')
router.register(r'', CollegeViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
