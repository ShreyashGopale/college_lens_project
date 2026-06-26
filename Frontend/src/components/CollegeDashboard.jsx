import { useEffect, useState } from "react";
import { collegeService, reviewService, galleryService, cutoffService, courseService, authService, collegeStudentService, problemService } from "../services/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Star, Users, MessageSquare, LogOut, MapPin, Building, Briefcase, IndianRupee, Upload, Camera, Trash2, Image, Video, Plus, Home, Settings, KeyRound, AlertTriangle, ChevronDown, ChevronLeft, ChevronRight, Eye, EyeOff, GraduationCap, CheckCircle, Clock, X, Pencil } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

export function CollegeDashboard({ user, onLogout, onGoHome }) {
    const [college, setCollege] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

    // Account Settings State
    const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
    const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(false);
    const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
    const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    // Gallery State
    const [galleryMedia, setGalleryMedia] = useState([]);
    const [galleryCategory, setGalleryCategory] = useState('classroom');
    const [galleryUploading, setGalleryUploading] = useState(false);
    const GALLERY_CATEGORIES = [
        { value: 'classroom', label: 'Classroom' },
        { value: 'campus', label: 'Campus' },
        { value: 'library', label: 'Library' },
        { value: 'hostel', label: 'Hostel' },
        { value: 'canteen', label: 'Canteen' },
        { value: 'seminar_hall', label: 'Seminar Hall' },
        { value: 'ground', label: 'Ground' },
        { value: 'laboratory', label: 'Laboratory' },
        { value: 'other', label: 'Other' },
    ];

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [isEditingDetails, setIsEditingDetails] = useState(false);
    const [isEditingFacilities, setIsEditingFacilities] = useState(false);
    const [editFormData, setEditFormData] = useState({});
    const [uploading, setUploading] = useState(false);

    // Banner Carousel State
    const [bannerImages, setBannerImages] = useState([]);
    const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
    const [bannerUploading, setBannerUploading] = useState(false);
    const [isPhotoMenuOpen, setIsPhotoMenuOpen] = useState(false);
    const [imageToDelete, setImageToDelete] = useState(null);

    // Cutoffs State
    const [cutoffs, setCutoffs] = useState([]);
    const [isEditingCutoff, setIsEditingCutoff] = useState(null); // null if creating or ID if editing
    const [showCutoffForm, setShowCutoffForm] = useState(false);
    const [cutoffFormData, setCutoffFormData] = useState({
        course: '',
        year: new Date().getFullYear(),
        caste: 'General',
        score: ''
    });

    // Courses State
    const [courses, setCourses] = useState([]);
    const [isEditingCourse, setIsEditingCourse] = useState(null);
    const [showCourseForm, setShowCourseForm] = useState(false);
    const [courseFormData, setCourseFormData] = useState({
        degree_type: 'B.E/B.TECH',
        name: '',
        duration: '',
        fee: '',
        established_year: '',
        average_package: '',
        number_of_students: ''
    });
    const DEGREE_TYPES = ['B.E/B.TECH', 'MBA', 'BCA', 'B.Sc', 'M.Tech', 'Diploma', 'Other'];

    // Student Data State
    const [students, setStudents] = useState([]);
    const [showStudentForm, setShowStudentForm] = useState(false);
    const [studentFormData, setStudentFormData] = useState({
        first_name: '',
        middle_name: '',
        last_name: '',
        branch: '',
        year_of_admission: new Date().getFullYear(),
        year_of_passout: new Date().getFullYear() + 4
    });

    // Problems State
    const [problems, setProblems] = useState([]);
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [showResolveForm, setShowResolveForm] = useState(false);
    const [resolveData, setResolveData] = useState({ action_description: '' });
    const [resolveAttachments, setResolveAttachments] = useState([]);
    const [resolving, setResolving] = useState(false);
    const [resolveError, setResolveError] = useState('');

    const PROBLEM_TYPES = [
        { value: 'technical', label: 'Technical' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'harassment', label: 'Harassment' },
        { value: 'ragging', label: 'Ragging' },
        { value: 'others', label: 'Others' },
    ];
    const TYPE_COLORS = {
        technical: 'bg-blue-100 text-blue-800',
        maintenance: 'bg-orange-100 text-orange-800',
        harassment: 'bg-red-100 text-red-800',
        ragging: 'bg-purple-100 text-purple-800',
        others: 'bg-gray-100 text-gray-800',
    };

    // New College Creation State
    const [newCollegeData, setNewCollegeData] = useState({
        name: "",
        location: "",
        description: "",
        established_year: "",
        website: ""
    });



    // Initialize edit form data when college loads
    useEffect(() => {
        if (college) {
            setEditFormData({
                placement_description: college.placement_description || "",
                average_package: college.average_package || "",
                highest_package: college.highest_package || "",
                name: college.name || "",
                location: college.location || "",
                established_year: college.established_year || "",
                description: college.description || "",
                website: college.website || "",
                hostel_available: college.hostel_available || false,
                hostel_fees: college.hostel_fees || "",
                bus_available: college.bus_available || false,
                mission: college.mission || "",
                vision: college.vision || ""
            });
        }
    }, [college]);

    // Auto-rotate banner images
    useEffect(() => {
        if (bannerImages.length > 1) {
            const timer = setInterval(() => {
                setCurrentBannerIndex((prev) => (prev === bannerImages.length - 1 ? 0 : prev + 1));
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [bannerImages.length]);

    const handleUpdateCollege = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const updatedCollege = await collegeService.update(college.id, editFormData);
            setCollege({ ...college, ...updatedCollege });
            setIsEditing(false);
            alert("College details updated successfully!");
        } catch (error) {
            console.error("Failed to update college", error);
            alert("Failed to update details. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateCollegeDetails = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const detailsData = {
                name: editFormData.name,
                location: editFormData.location,
                established_year: editFormData.established_year,
                website: editFormData.website,
                description: editFormData.description,
                hostel_available: editFormData.hostel_available,
                hostel_fees: editFormData.hostel_fees,
                bus_available: editFormData.bus_available,
                mission: editFormData.mission,
                vision: editFormData.vision
            };
            const updatedCollege = await collegeService.update(college.id, detailsData);
            setCollege({ ...college, ...updatedCollege });
            setIsEditingDetails(false);
            alert("College profile updated successfully!");
        } catch (error) {
            console.error("Failed to update college details", error);
            alert("Failed to update details. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateCollegeFacilities = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const facilitiesData = {
                hostel_available: editFormData.hostel_available,
                hostel_fees: editFormData.hostel_fees,
                bus_available: editFormData.bus_available
            };
            const updatedCollege = await collegeService.update(college.id, facilitiesData);
            setCollege({ ...college, ...updatedCollege });
            setIsEditingFacilities(false);
            alert("Facilities updated successfully!");
        } catch (error) {
            console.error("Failed to update facilities", error);
            alert("Failed to update facilities. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveCutoff = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const data = { ...cutoffFormData, college: college.id };
            if (isEditingCutoff) {
                const updatedCutoff = await cutoffService.update(isEditingCutoff, data);
                setCutoffs(prev => prev.map(c => c.id === isEditingCutoff ? updatedCutoff : c));
                alert("Cutoff updated successfully!");
            } else {
                const newCutoff = await cutoffService.create(data);
                setCutoffs(prev => [...prev, newCutoff]);
                alert("Cutoff added successfully!");
            }
            setShowCutoffForm(false);
            setCutoffFormData({ course: '', year: new Date().getFullYear(), caste: 'General', score: '' });
            setIsEditingCutoff(null);
        } catch (error) {
            console.error("Failed to save cutoff", error);
            alert("Failed to save cutoff. Check if a cutoff for this caste/course/year already exists.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCutoff = async (id) => {
        if (!confirm("Are you sure you want to delete this cutoff?")) return;
        try {
            await cutoffService.delete(id);
            setCutoffs(prev => prev.filter(c => c.id !== id));
            alert("Cutoff deleted seamlessly!");
        } catch (error) {
            console.error("Failed to delete cutoff", error);
            alert("Failed to delete cutoff");
        }
    };

    const handleEditCutoffInit = (cutoff) => {
        setIsEditingCutoff(cutoff.id);
        setCutoffFormData({
            course: cutoff.course,
            year: cutoff.year,
            caste: cutoff.caste,
            score: cutoff.score
        });
        setShowCutoffForm(true);
    };

    const handleSaveCourse = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const data = { ...courseFormData, college: college.id, number_of_students: parseInt(courseFormData.number_of_students) || null };
            if (isEditingCourse) {
                const updatedCourse = await courseService.update(isEditingCourse, data);
                setCourses(prev => prev.map(c => c.id === isEditingCourse ? updatedCourse : c));
                alert("Branch updated successfully!");
            } else {
                const newCourse = await courseService.create(data);
                setCourses(prev => [...prev, newCourse]);
                alert("Branch added successfully!");
            }
            setShowCourseForm(false);
            setCourseFormData({ degree_type: 'B.E/B.TECH', name: '', duration: '', fee: '', established_year: '', average_package: '', number_of_students: '' });
            setIsEditingCourse(null);
        } catch (error) {
            console.error("Failed to save branch", error);
            alert("Failed to save branch parameters correctly.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!confirm("Are you sure you want to delete this branch?")) return;
        try {
            await courseService.delete(id);
            setCourses(prev => prev.filter(c => c.id !== id));
            alert("Branch deleted seamlessly!");
        } catch (error) {
            console.error("Failed to delete branch", error);
            alert("Failed to delete branch.");
        }
    };

    const handleOpenStudentForm = () => {
        const initialBranch = courses.length > 0 ? courses[0].id : '';
        setStudentFormData({
            first_name: '',
            middle_name: '',
            last_name: '',
            branch: initialBranch,
            year_of_admission: new Date().getFullYear(),
            year_of_passout: new Date().getFullYear() + 4
        });
        setShowStudentForm(true);
    };

    const handleSaveStudent = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const data = { 
                ...studentFormData, 
                college: college.id, 
                branch: parseInt(studentFormData.branch),
                year_of_admission: parseInt(studentFormData.year_of_admission),
                year_of_passout: parseInt(studentFormData.year_of_passout)
            };
            const newStudent = await collegeStudentService.create(data);
            setStudents(prev => [...prev, newStudent]);
            alert("Student added successfully to database!");
            setShowStudentForm(false);
            setStudentFormData({
                first_name: '',
                middle_name: '',
                last_name: '',
                branch: '',
                year_of_admission: new Date().getFullYear(),
                year_of_passout: new Date().getFullYear() + 4
            });
        } catch (error) {
            console.error("Failed to save student", error);
            alert("Failed to save student record. Make sure all fields are valid.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteStudent = async (id) => {
        if (!confirm("Are you sure you want to delete this student record?")) return;
        try {
            await collegeStudentService.delete(id);
            setStudents(prev => prev.filter(s => s.id !== id));
            alert("Student record deleted successfully!");
        } catch (error) {
            console.error("Failed to delete student", error);
            alert("Failed to delete student record.");
        }
    };

    const handleEditCourseInit = (course) => {
        setIsEditingCourse(course.id);
        setCourseFormData({
            degree_type: course.degree_type || 'B.E/B.TECH',
            name: course.name || '',
            duration: course.duration || '',
            fee: course.fee || '',
            established_year: course.established_year || '',
            average_package: course.average_package || '',
            number_of_students: course.number_of_students || ''
        });
        setShowCourseForm(true);
    };

    const handleCreateCollege = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const createdCollege = await collegeService.create(newCollegeData);

            // Update local user state to reflect new college_id
            const updatedUser = { ...user, college_id: createdCollege.id };
            localStorage.setItem('user', JSON.stringify(updatedUser));

            // Trigger reload or just set state
            window.location.reload(); // Simplest way to refresh everything including user context
        } catch (error) {
            console.error("Failed to create college", error);
            alert("Failed to create college. Please try again.");
            setLoading(false);
        }
    };



    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setUploading(true);
            const formData = new FormData();
            formData.append('image', file);

            const updatedCollege = await collegeService.update(college.id, formData);
            setCollege({ ...college, image: updatedCollege.image });
            alert("College photo updated successfully!");
        } catch (error) {
            console.error("Failed to upload photo", error);
            alert("Failed to upload photo. Please try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteBannerImage = async () => {
        if (!imageToDelete) return;
        try {
            setBannerUploading(true);
            await galleryService.delete(imageToDelete);
            setBannerImages(prev => prev.filter(img => img.id !== imageToDelete));
            setGalleryMedia(prev => prev.filter(img => img.id !== imageToDelete));
            setImageToDelete(null);
            if (currentBannerIndex >= bannerImages.length - 1) {
                setCurrentBannerIndex(Math.max(0, bannerImages.length - 2));
            }
            alert("Banner image deleted successfully!");
        } catch (error) {
            console.error("Failed to delete banner", error);
            alert("Failed to delete image.");
        } finally {
            setBannerUploading(false);
        }
    };

    // Initial data fetch
    useEffect(() => {
        const fetchData = async () => {
            if (!user?.college_id) {
                // If user doesn't have a college_id, we stop loading but don't fetch
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                // Fetch college details
                const collegeData = await collegeService.getDetail(user.college_id);
                setCollege(collegeData);

                // Fetch reviews (if not included in detail)
                if (collegeData.reviews) {
                    setReviews(collegeData.reviews);
                } else {
                    const reviewsData = await reviewService.getByCollege(user.college_id);
                    setReviews(reviewsData);
                }

                // Fetch gallery media
                const galleryData = await galleryService.getByCollege(user.college_id);
                setGalleryMedia(galleryData);

                // Filter banner images from gallery (campus category) for the carousel
                const bannerImgs = galleryData.filter(item => item.file && (item.file.endsWith('.jpg') || item.file.endsWith('.jpeg') || item.file.endsWith('.png') || item.file.endsWith('.webp') || item.file.endsWith('.gif') || item.category === 'campus'));
                setBannerImages(bannerImgs);

                // Initialize cutoffs locally
                if (collegeData.cutoffs) {
                    setCutoffs(collegeData.cutoffs);
                }
                if (collegeData.courses) {
                    setCourses(collegeData.courses);
                }
                
                // Fetch student records
                const studentList = await collegeStudentService.getByCollege(user.college_id);
                setStudents(studentList);

                // Fetch problem reports
                try {
                    const problemsData = await problemService.getAll();
                    setProblems(problemsData);
                } catch (err) {
                    console.warn("Could not fetch problems", err);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
                alert("Failed to load dashboard data. Please try refreshing.");
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">Loading dashboard...</div>;
    }

    if (!user?.college_id) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <CardTitle className="text-2xl">Create College Profile</CardTitle>
                        <CardDescription>
                            Welcome! Let's set up your college profile to get started.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateCollege} className="space-y-4">
                            <div>
                                <Label>College Name</Label>
                                <Input
                                    required
                                    value={newCollegeData.name}
                                    onChange={(e) => setNewCollegeData({ ...newCollegeData, name: e.target.value })}
                                    placeholder="e.g. Indian Institute of Technology, Bombay"
                                />
                            </div>
                            <div>
                                <Label>Location</Label>
                                <Input
                                    required
                                    value={newCollegeData.location}
                                    onChange={(e) => setNewCollegeData({ ...newCollegeData, location: e.target.value })}
                                    placeholder="e.g. Mumbai, Maharashtra"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label>Established Year</Label>
                                    <Input
                                        type="number"
                                        required
                                        value={newCollegeData.established_year}
                                        onChange={(e) => setNewCollegeData({ ...newCollegeData, established_year: e.target.value })}
                                        placeholder="e.g. 1958"
                                    />
                                </div>
                                <div>
                                    <Label>Website</Label>
                                    <Input
                                        type="url"
                                        required
                                        value={newCollegeData.website}
                                        onChange={(e) => setNewCollegeData({ ...newCollegeData, website: e.target.value })}
                                        placeholder="https://example.com"
                                    />
                                </div>
                            </div>
                            <div>
                                <Label>Description</Label>
                                <Textarea
                                    required
                                    value={newCollegeData.description}
                                    onChange={(e) => setNewCollegeData({ ...newCollegeData, description: e.target.value })}
                                    placeholder="Tell us about the college..."
                                    className="min-h-[100px]"
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Creating Profile..." : "Create Profile"}
                            </Button>
                        </form>
                        <div className="mt-4 text-center">
                            <Button variant="link" onClick={() => setIsLogoutDialogOpen(true)} className="text-gray-500">
                                Logout
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">Loading dashboard...</div>;
    }

    if (!college) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h2 className="text-xl font-bold mb-2">College Not Found</h2>
                <p className="text-gray-600 mb-4">Could not load college details.</p>
                <Button onClick={() => setIsLogoutDialogOpen(true)}>Logout</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Dashboard Header */}
            <header className="bg-white border-b shadow-sm relative z-50">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={onGoHome} className="text-gray-500 hover:text-gray-900 border" title="Go to Home Page">
                            <Home className="w-5 h-5" />
                        </Button>
                        <div className="flex items-center gap-2">
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                                <p className="text-sm text-gray-500">{college.name}</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">Welcome, {user.username}</span>
                        {/* Account Dropdown */}
                        <div className="relative">
                            <Button
                                variant="outline"
                                size="sm"
                                className="gap-2"
                                onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                            >
                                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>
                                Account
                                <ChevronDown className={`w-4 h-4 transition-transform ${isAccountMenuOpen ? 'rotate-180' : ''}`} />
                            </Button>
                            {isAccountMenuOpen && (
                                <>
                                    {/* Invisible overlay to close the dropdown */}
                                    <div className="fixed inset-0 z-[60]" onClick={() => setIsAccountMenuOpen(false)} />
                                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border z-[70] py-1">
                                        <button
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                                            onClick={() => { setIsAccountMenuOpen(false); }}
                                        >
                                            <Building className="w-4 h-4 text-blue-600" />
                                            Dashboard
                                        </button>
                                        <button
                                            className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                                            onClick={() => { setIsAccountMenuOpen(false); setIsAccountSettingsOpen(true); }}
                                        >
                                            <Settings className="w-4 h-4 text-gray-500" />
                                            Account Settings
                                        </button>
                                        <div className="border-t my-1" />
                                        <button
                                            className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                                            onClick={() => { setIsAccountMenuOpen(false); setIsLogoutDialogOpen(true); }}
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {/* College Info & Stats - with Background Carousel */}
                <div className={`relative overflow-hidden mb-8 ${bannerImages.length > 0 ? 'rounded-2xl shadow-lg' : 'bg-white rounded-lg shadow-sm'}`}>
                    {/* Carousel Background */}
                    {bannerImages.length > 0 && (
                        <>
                            {bannerImages.map((img, index) => (
                                <div
                                    key={img.id}
                                    className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                                    style={{ opacity: index === currentBannerIndex ? 1 : 0 }}
                                >
                                    <img
                                        src={img.file}
                                        alt={`College banner ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))}
                            {/* Carousel Navigation Arrows */}
                            {bannerImages.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setCurrentBannerIndex(prev => prev === 0 ? bannerImages.length - 1 : prev - 1)}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => setCurrentBannerIndex(prev => prev === bannerImages.length - 1 ? 0 : prev + 1)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-black/60 text-white rounded-full p-1.5 transition-colors"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                    {/* Dots Indicator */}
                                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5">
                                        {bannerImages.map((_, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setCurrentBannerIndex(idx)}
                                                className={`w-2 h-2 rounded-full transition-colors ${idx === currentBannerIndex ? 'bg-white' : 'bg-white/50'}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                            {/* Dark Gradient Overlay for readability */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20 z-10 pointer-events-none" />
                        </>
                    )}

                    {/* Edit Photo Dropdown */}
                    <div className="absolute top-4 right-4 z-50">
                        <div 
                            className={`rounded-full p-2 cursor-pointer transition-colors ${bannerImages.length > 0 ? 'bg-white/20 hover:bg-white/40 backdrop-blur-sm text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800 border'}`}
                            onClick={() => setIsPhotoMenuOpen(!isPhotoMenuOpen)}
                            title="Edit banner image"
                        >
                            <Pencil className="w-5 h-5" />
                        </div>
                        {isPhotoMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-[60]" onClick={() => setIsPhotoMenuOpen(false)} />
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border z-[70] py-1 overflow-hidden">
                                    <label className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 cursor-pointer">
                                        <Upload className="w-4 h-4" />
                                        Upload New
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            disabled={bannerUploading}
                                            onChange={async (e) => {
                                                setIsPhotoMenuOpen(false);
                                                const file = e.target.files[0];
                                                if (!file) return;
                                                try {
                                                    setBannerUploading(true);
                                                    const formData = new FormData();
                                                    formData.append('file', file);
                                                    formData.append('college', college.id);
                                                    formData.append('category', 'campus');
                                                    formData.append('title', file.name.split('.')[0]);
                                                    const newMedia = await galleryService.upload(formData);
                                                    setBannerImages(prev => [...prev, newMedia]);
                                                    setGalleryMedia(prev => [newMedia, ...prev]);
                                                    setCurrentBannerIndex(bannerImages.length);
                                                } catch (error) {
                                                    console.error("Banner upload failed", error);
                                                    alert("Failed to upload banner image.");
                                                } finally {
                                                    setBannerUploading(false);
                                                    e.target.value = '';
                                                }
                                            }}
                                        />
                                    </label>
                                    {bannerImages.length > 0 && (
                                        <button 
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3"
                                            onClick={() => {
                                                setIsPhotoMenuOpen(false);
                                                setImageToDelete(bannerImages[currentBannerIndex]?.id);
                                            }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Delete Current
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                    {bannerUploading && (
                        <div className={`absolute top-4 right-16 z-[60] px-3 py-1.5 rounded-full text-xs ${bannerImages.length > 0 ? 'bg-black/60 text-white' : 'bg-gray-200 text-gray-800'}`}>
                            Uploading...
                        </div>
                    )}

                    {/* Foreground Content */}
                    <div className={`relative z-10 flex flex-col justify-end ${bannerImages.length > 0 ? 'p-6' : 'p-6'}`} style={bannerImages.length > 0 ? { minHeight: '340px' } : {}}>
                        <div className="flex flex-col items-start gap-3">
                            {/* College Logo */}
                            <div className={`relative group flex-shrink-0 overflow-hidden ${bannerImages.length > 0 ? 'rounded-xl border-2 border-white/30 shadow-lg' : 'rounded-lg border'}`} style={{ width: '120px', height: '120px', minWidth: '120px', minHeight: '120px', maxWidth: '120px', maxHeight: '120px' }}>
                                {college.image ? (
                                    <img
                                        src={college.image}
                                        alt={college.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className={`w-full h-full flex items-center justify-center ${bannerImages.length > 0 ? 'bg-white/20 backdrop-blur-sm text-white/70' : 'bg-gray-100 text-gray-400'}`}>
                                        <Building className="w-12 h-12" />
                                    </div>
                                )}
                                <label className="absolute inset-0 bg-black/50 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl">
                                    <Camera className="w-6 h-6 mb-1" />
                                    <span className="text-xs">Change Logo</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handlePhotoUpload}
                                        disabled={uploading}
                                    />
                                </label>
                                {uploading && <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10 rounded-xl"><span className="text-xs font-bold text-gray-800">Uploading...</span></div>}
                            </div>

                            {/* College Info & Rating */}
                            <div className="flex flex-col items-start gap-2">
                                <h2 className={`text-xl md:text-2xl font-bold px-4 py-1.5 rounded-full inline-block ${bannerImages.length > 0 ? 'bg-white text-gray-900 shadow-md' : 'text-gray-900'}`}>
                                    {college.name}
                                </h2>
                                <div className="flex flex-wrap items-center gap-3">
                                    <p className={`flex items-center gap-1 text-sm px-3 py-1.5 rounded-full ${bannerImages.length > 0 ? 'bg-black/60 backdrop-blur-md text-white' : 'text-gray-500 border bg-gray-50'}`}>
                                        <MapPin className="w-4 h-4" /> {college.location}
                                    </p>
                                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${bannerImages.length > 0 ? 'bg-white shadow-md text-gray-900 font-bold' : 'bg-white border text-gray-900 font-bold'}`}>
                                        <Star className="w-4 h-4 fill-current text-yellow-500" />
                                        <span className="text-sm">{college.average_rating || "0.0"} / 5</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <Tabs defaultValue="reviews" className="w-full">
                    <TabsList className="mb-6">
                        <TabsTrigger value="reviews">Student Reviews</TabsTrigger>
                        <TabsTrigger value="placements">Placements</TabsTrigger>
                        <TabsTrigger value="facilities">Facilities</TabsTrigger>
                        <TabsTrigger value="cutoffs">Cutoffs</TabsTrigger>
                        <TabsTrigger value="gallery">Gallery</TabsTrigger>
                        <TabsTrigger value="courses">Branches & Courses</TabsTrigger>
                        <TabsTrigger value="students">Student Data</TabsTrigger>
                        <TabsTrigger value="problems" className="flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Problems
                            {problems.filter(p => p.status === 'pending').length > 0 && (
                                <span className="ml-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                                    {problems.filter(p => p.status === 'pending').length}
                                </span>
                            )}
                        </TabsTrigger>
                        <TabsTrigger value="details">College Details</TabsTrigger>
                    </TabsList>

                    <TabsContent value="placements">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <Briefcase className="w-5 h-5 text-blue-600" />
                                    Placement Highlights
                                </CardTitle>
                                <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
                                    {isEditing ? "Cancel Edit" : "Edit Details"}
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {isEditing ? (
                                    <form onSubmit={handleUpdateCollege} className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label>Average Package (LPA)</Label>
                                                <div className="relative">
                                                    <IndianRupee className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                                                    <Input
                                                        type="number"
                                                        className="pl-9"
                                                        value={editFormData.average_package}
                                                        onChange={(e) => setEditFormData({ ...editFormData, average_package: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <Label>Highest Package (LPA)</Label>
                                                <div className="relative">
                                                    <IndianRupee className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                                                    <Input
                                                        type="number"
                                                        className="pl-9"
                                                        value={editFormData.highest_package}
                                                        onChange={(e) => setEditFormData({ ...editFormData, highest_package: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Placement Description</Label>
                                            <textarea
                                                className="w-full min-h-[150px] p-3 text-sm border rounded-md mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                placeholder="Describe your college's placement record, top recruiters, and statistics..."
                                                value={editFormData.placement_description}
                                                onChange={(e) => setEditFormData({ ...editFormData, placement_description: e.target.value })}
                                            />
                                        </div>
                                        <Button type="submit" className="w-full">Save Changes</Button>
                                    </form>
                                ) : (
                                    <div className="space-y-6">
                                        <div className="prose max-w-none text-gray-700">
                                            {college.placement_description ? (
                                                <p className="whitespace-pre-line">{college.placement_description}</p>
                                            ) : (
                                                <div className="text-center py-8 bg-gray-50 rounded-lg dashed-border">
                                                    <p className="text-gray-500">No placement details added yet.</p>
                                                    <Button variant="link" onClick={() => setIsEditing(true)}>Add Details</Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>



                    <TabsContent value="reviews">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent Reviews</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {reviews.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">No reviews yet.</div>
                                ) : (
                                    <div className="space-y-6">
                                        {reviews.map((review) => (
                                            <div key={review.id} className="border-b last:border-0 pb-6 last:pb-0">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="font-semibold text-gray-900">
                                                            {review.user?.username || "Student"}
                                                        </div>
                                                        <div className="flex items-center">
                                                            {[...Array(5)].map((_, i) => (
                                                                <Star
                                                                    key={i}
                                                                    className={`w-3 h-3 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {new Date(review.created_at).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <p className="text-gray-700 text-sm mb-3">{review.text}</p>

                                                {/* Comments Section */}
                                                {review.comments && review.comments.length > 0 && (
                                                    <div className="bg-gray-50 p-3 rounded-md mt-2">
                                                        <p className="text-xs font-semibold text-gray-600 mb-2">Comments:</p>
                                                        <div className="space-y-2">
                                                            {review.comments.map((comment) => (
                                                                <div key={comment.id} className="text-xs text-gray-600 border-l-2 border-blue-200 pl-2">
                                                                    <span className="font-medium">{comment.user?.username}: </span>
                                                                    {comment.text}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="courses">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Branches & Degrees</CardTitle>
                                <Button size="sm" onClick={() => { setShowCourseForm(!showCourseForm); setIsEditingCourse(null); setCourseFormData({ degree_type: 'B.E/B.TECH', name: '', duration: '', fee: '', established_year: '', average_package: '', number_of_students: '' }); }}>
                                    {showCourseForm ? "Cancel" : "Add Branch"}
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {showCourseForm && (
                                    <div className="bg-gray-50 p-6 rounded-lg border mb-8">
                                        <h4 className="font-semibold text-gray-900 mb-4">{isEditingCourse ? "Edit Branch" : "Add New Branch"}</h4>
                                        <form onSubmit={handleSaveCourse} className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label>Degree Type</Label>
                                                    <select required className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" value={courseFormData.degree_type} onChange={(e) => setCourseFormData({ ...courseFormData, degree_type: e.target.value })}>
                                                        {DEGREE_TYPES.map(type => (
                                                            <option key={type} value={type}>{type}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Course / Branch Name</Label>
                                                    <Input required value={courseFormData.name} onChange={(e) => setCourseFormData({ ...courseFormData, name: e.target.value })} placeholder="e.g. Computer Science Engineering" />
                                                </div>
                                                <div>
                                                    <Label>Established Year</Label>
                                                    <Input type="number" value={courseFormData.established_year} onChange={(e) => setCourseFormData({ ...courseFormData, established_year: e.target.value })} placeholder="e.g. 2005" />
                                                </div>
                                                <div>
                                                    <Label>Average Package</Label>
                                                    <Input value={courseFormData.average_package} onChange={(e) => setCourseFormData({ ...courseFormData, average_package: e.target.value })} placeholder="e.g. 8 LPA" />
                                                </div>
                                                <div>
                                                    <Label>Number of Students</Label>
                                                    <Input type="number" value={courseFormData.number_of_students} onChange={(e) => setCourseFormData({ ...courseFormData, number_of_students: e.target.value })} placeholder="e.g. 120" />
                                                </div>
                                                <div>
                                                    <Label>Course Duration</Label>
                                                    <Input required value={courseFormData.duration} onChange={(e) => setCourseFormData({ ...courseFormData, duration: e.target.value })} placeholder="e.g. 4 Years" />
                                                </div>
                                                <div>
                                                    <Label>Course Fees</Label>
                                                    <Input value={courseFormData.fee} onChange={(e) => setCourseFormData({ ...courseFormData, fee: e.target.value })} placeholder="e.g. ₹1,50,000 / year" />
                                                </div>
                                            </div>
                                            <Button type="submit" className="w-full mt-4" disabled={loading}>{loading ? "Saving..." : "Save Branch Details"}</Button>
                                        </form>
                                    </div>
                                )}
                                
                                <div className="space-y-6">
                                    {DEGREE_TYPES.map(type => {
                                        const typeCourses = courses.filter(c => c.degree_type === type);
                                        if (typeCourses.length === 0) return null;
                                        
                                        return (
                                            <div key={type} className="border-l-4 border-blue-600 pl-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                                <h4 className="text-xl font-bold text-gray-900 mb-4">{type} Programs</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {typeCourses.map(course => (
                                                        <div key={course.id} className="p-4 bg-gray-50 rounded-lg border group relative">
                                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                                                <Button size="sm" variant="outline" className="h-8 shadow" onClick={() => handleEditCourseInit(course)}>Edit</Button>
                                                                <Button size="sm" variant="destructive" className="h-8 shadow" onClick={() => handleDeleteCourse(course.id)}>Delete</Button>
                                                            </div>
                                                            <h5 className="font-bold text-lg text-blue-900 mb-2">{course.name}</h5>
                                                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                                                <p><strong>Duration:</strong> {course.duration}</p>
                                                                <p><strong>Fees:</strong> {course.fee || 'N/A'}</p>
                                                                <p><strong>Avg Package:</strong> {course.average_package || 'N/A'}</p>
                                                                <p><strong>Strength:</strong> {course.number_of_students || 'N/A'}</p>
                                                                <p><strong>Est. Year:</strong> {course.established_year || 'N/A'}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {courses.length === 0 && !showCourseForm && (
                                        <div className="text-center py-8 text-gray-500">No branches added yet.</div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="students">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle className="flex items-center gap-2">
                                        <GraduationCap className="w-5 h-5 text-blue-600" />
                                        Official Student Records
                                    </CardTitle>
                                    <CardDescription>
                                        Manage your college's official student list. Students must be on this list to successfully verify and sign up.
                                    </CardDescription>
                                </div>
                                <Button size="sm" onClick={handleOpenStudentForm}>
                                    <Plus className="w-4 h-4 mr-1" /> Add Student
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {showStudentForm && (
                                    <div className="bg-gray-50 p-6 rounded-lg border mb-8">
                                        <h4 className="font-semibold text-gray-900 mb-4">Add Official Student</h4>
                                        <form onSubmit={handleSaveStudent} className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <Label>First Name</Label>
                                                    <Input 
                                                        required 
                                                        value={studentFormData.first_name} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, first_name: e.target.value })} 
                                                        placeholder="e.g. Rahul" 
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Middle Name</Label>
                                                    <Input 
                                                        value={studentFormData.middle_name} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, middle_name: e.target.value })} 
                                                        placeholder="e.g. Kumar" 
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Last Name</Label>
                                                    <Input 
                                                        required 
                                                        value={studentFormData.last_name} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, last_name: e.target.value })} 
                                                        placeholder="e.g. Sharma" 
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Branch / Course</Label>
                                                    <select 
                                                        required 
                                                        className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400" 
                                                        value={studentFormData.branch} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, branch: e.target.value })}
                                                    >
                                                        <option value="" disabled>Select Branch</option>
                                                        {courses.map(course => (
                                                            <option key={course.id} value={course.id}>
                                                                {course.degree_type} - {course.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Year of Admission</Label>
                                                    <Input 
                                                        type="number" 
                                                        required 
                                                        value={studentFormData.year_of_admission} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, year_of_admission: e.target.value })} 
                                                        placeholder="e.g. 2023" 
                                                    />
                                                </div>
                                                <div>
                                                    <Label>Year of Passout</Label>
                                                    <Input 
                                                        type="number" 
                                                        required 
                                                        value={studentFormData.year_of_passout} 
                                                        onChange={(e) => setStudentFormData({ ...studentFormData, year_of_passout: e.target.value })} 
                                                        placeholder="e.g. 2027" 
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex gap-2 justify-end mt-4">
                                                <Button type="button" variant="outline" onClick={() => setShowStudentForm(false)}>
                                                    Cancel
                                                </Button>
                                                <Button type="submit" disabled={loading}>
                                                    {loading ? "Adding..." : "Add Student Record"}
                                                </Button>
                                            </div>
                                        </form>
                                    </div>
                                )}
                                
                                {students.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500">
                                        No student records uploaded yet. Add students so they can verify their accounts.
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm text-left text-gray-500 border">
                                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3">Student Name</th>
                                                    <th scope="col" className="px-6 py-3">Degree & Branch</th>
                                                    <th scope="col" className="px-6 py-3 text-center">Admission Year</th>
                                                    <th scope="col" className="px-6 py-3 text-center">Passout Year</th>
                                                    <th scope="col" className="px-6 py-3 text-right">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {students.map((student) => (
                                                    <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                                                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                                            {student.first_name} {student.middle_name ? student.middle_name + " " : ""}{student.last_name}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            {student.branch_degree_type} - {student.branch_name}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            {student.year_of_admission}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            {student.year_of_passout}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                className="text-red-600 hover:text-red-900 hover:bg-red-50"
                                                                onClick={() => handleDeleteStudent(student.id)}
                                                                title="Delete Record"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="details">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>College Profile</CardTitle>
                                <Button variant="outline" size="sm" onClick={() => setIsEditingDetails(!isEditingDetails)}>
                                    {isEditingDetails ? "Cancel Edit" : "Edit Details"}
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {isEditingDetails ? (
                                    <form onSubmit={handleUpdateCollegeDetails} className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <Label>College Name</Label>
                                                <Input
                                                    required
                                                    value={editFormData.name}
                                                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                                    placeholder="College Name"
                                                />
                                            </div>
                                            <div>
                                                <Label>Location</Label>
                                                <Input
                                                    required
                                                    value={editFormData.location}
                                                    onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                                                    placeholder="Location"
                                                />
                                            </div>
                                            <div>
                                                <Label>Website</Label>
                                                <Input
                                                    type="url"
                                                    required
                                                    value={editFormData.website}
                                                    onChange={(e) => setEditFormData({ ...editFormData, website: e.target.value })}
                                                    placeholder="https://example.com"
                                                />
                                            </div>
                                            <div>
                                                <Label>Established Year</Label>
                                                <Input
                                                    type="number"
                                                    required
                                                    value={editFormData.established_year}
                                                    onChange={(e) => setEditFormData({ ...editFormData, established_year: e.target.value })}
                                                    placeholder="e.g. 1958"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <Label>Description</Label>
                                            <textarea
                                                className="w-full min-h-[150px] p-3 text-sm border rounded-md mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                required
                                                value={editFormData.description}
                                                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                                                placeholder="Tell us about the college..."
                                            />
                                        </div>

                                        {/* Vision */}
                                        <div>
                                            <Label>Vision Statement</Label>
                                            <textarea
                                                className="w-full min-h-[100px] p-3 text-sm border rounded-md mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={editFormData.vision}
                                                onChange={(e) => setEditFormData({ ...editFormData, vision: e.target.value })}
                                                placeholder="Enter the college's vision statement..."
                                            />
                                        </div>

                                        {/* Mission */}
                                        <div>
                                            <Label>Mission Statement</Label>
                                            <textarea
                                                className="w-full min-h-[100px] p-3 text-sm border rounded-md mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                value={editFormData.mission}
                                                onChange={(e) => setEditFormData({ ...editFormData, mission: e.target.value })}
                                                placeholder="Enter the college's mission statement..."
                                            />
                                        </div>
                                        
                                        {/* Facilities Section in Edit Form */}
                                        <Button type="submit" className="w-full">Save Changes</Button>
                                    </form>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">College Name</label>
                                                <p className="text-gray-900">{college.name}</p>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Location</label>
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="w-4 h-4 text-gray-400" />
                                                    <p className="text-gray-900">{college.location}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Website</label>
                                                <a href={college.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline block truncate">
                                                    {college.website}
                                                </a>
                                            </div>
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Established</label>
                                                <p className="text-gray-900">{college.established_year}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Description</label>
                                            <p className="text-gray-700 mt-1">{college.description}</p>
                                        </div>
                                        {(college.vision || college.mission) && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                                                    <label className="text-sm font-medium text-blue-700">Vision</label>
                                                    <p className="text-gray-700 mt-1 italic">{college.vision || <span className="text-gray-400">Not added yet</span>}</p>
                                                </div>
                                                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                                                    <label className="text-sm font-medium text-green-700">Mission</label>
                                                    <p className="text-gray-700 mt-1 italic">{college.mission || <span className="text-gray-400">Not added yet</span>}</p>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="facilities">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Campus Facilities</CardTitle>
                                <Button variant="outline" size="sm" onClick={() => setIsEditingFacilities(!isEditingFacilities)}>
                                    {isEditingFacilities ? "Cancel Edit" : "Edit Facilities"}
                                </Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {isEditingFacilities ? (
                                    <form onSubmit={handleUpdateCollegeFacilities} className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-3 bg-gray-50 p-4 rounded-lg border">
                                                <div className="flex items-center gap-2">
                                                    <input 
                                                        type="checkbox" 
                                                        id="hostel_available"
                                                        checked={editFormData.hostel_available}
                                                        onChange={(e) => setEditFormData({ ...editFormData, hostel_available: e.target.checked })}
                                                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                                    />
                                                    <Label htmlFor="hostel_available" className="text-base cursor-pointer">Hostel Facility Available</Label>
                                                </div>
                                                {editFormData.hostel_available && (
                                                    <div className="ml-6 mt-3">
                                                        <Label className="text-sm text-gray-500">Hostel Fees</Label>
                                                        <Input
                                                            className="mt-1"
                                                            value={editFormData.hostel_fees}
                                                            onChange={(e) => setEditFormData({ ...editFormData, hostel_fees: e.target.value })}
                                                            placeholder="e.g. ₹50,000/year"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="bg-gray-50 p-4 rounded-lg border">
                                                <div className="flex items-center gap-2">
                                                    <input 
                                                        type="checkbox" 
                                                        id="bus_available"
                                                        checked={editFormData.bus_available}
                                                        onChange={(e) => setEditFormData({ ...editFormData, bus_available: e.target.checked })}
                                                        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                                                    />
                                                    <Label htmlFor="bus_available" className="text-base cursor-pointer">Bus Facility Available</Label>
                                                </div>
                                            </div>
                                        </div>
                                        <Button type="submit" className="w-full">Save Changes</Button>
                                    </form>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="bg-white p-6 rounded-lg border flex items-start gap-4">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${college.hostel_available ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                                <Building className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900">Hostel Facility</h3>
                                                <p className={`mt-1 font-medium ${college.hostel_available ? "text-green-600" : "text-gray-500"}`}>
                                                    {college.hostel_available ? "✓ Available" : "✗ Not Available"}
                                                </p>
                                                {college.hostel_available && college.hostel_fees && (
                                                    <p className="text-sm text-gray-600 mt-2"><strong>Fees:</strong> {college.hostel_fees}</p>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="bg-white p-6 rounded-lg border flex items-start gap-4">
                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${college.bus_available ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                {/* Reusing MapPin for bus temporarily, could be a Bus icon if imported */}
                                                <MapPin className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900">Bus Facility</h3>
                                                <p className={`mt-1 font-medium ${college.bus_available ? "text-green-600" : "text-gray-500"}`}>
                                                    {college.bus_available ? "✓ Available" : "✗ Not Available"}
                                                </p>
                                                {college.bus_available && (
                                                    <p className="text-sm text-gray-600 mt-2"><strong>Note:</strong> Bus fees depends on route</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="cutoffs">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle>Admission Cutoffs</CardTitle>
                                <Button size="sm" onClick={() => { setShowCutoffForm(!showCutoffForm); setIsEditingCutoff(null); setCutoffFormData({ course: '', year: new Date().getFullYear(), caste: 'General', score: '' }); }}>
                                    {showCutoffForm ? "Cancel" : "Add Cutoff"}
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {showCutoffForm && (
                                    <div className="bg-gray-50 p-6 rounded-lg border mb-8">
                                        <h4 className="font-semibold text-gray-900 mb-4">{isEditingCutoff ? "Edit Cutoff" : "Add New Cutoff"}</h4>
                                        <form onSubmit={handleSaveCutoff} className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <Label>Course Name</Label>
                                                    <Input required value={cutoffFormData.course} onChange={(e) => setCutoffFormData({ ...cutoffFormData, course: e.target.value })} placeholder="e.g. B.Tech Computer Engineering" />
                                                </div>
                                                <div>
                                                    <Label>Year</Label>
                                                    <select required className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent" value={cutoffFormData.year} onChange={(e) => setCutoffFormData({ ...cutoffFormData, year: parseInt(e.target.value) })}>
                                                        {[0, 1, 2].map(offset => {
                                                            const yearOption = new Date().getFullYear() - offset;
                                                            return <option key={yearOption} value={yearOption}>{yearOption}</option>;
                                                        })}
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Caste / Category</Label>
                                                    <select required className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent" value={cutoffFormData.caste} onChange={(e) => setCutoffFormData({ ...cutoffFormData, caste: e.target.value })}>
                                                        <option value="General">General</option>
                                                        <option value="OBC">OBC</option>
                                                        <option value="SC">SC</option>
                                                        <option value="ST">ST</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <Label>Cutoff Score / Percentile</Label>
                                                    <Input required value={cutoffFormData.score} onChange={(e) => setCutoffFormData({ ...cutoffFormData, score: e.target.value })} placeholder="e.g. 98.5" />
                                                </div>
                                            </div>
                                            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Cutoff"}</Button>
                                        </form>
                                    </div>
                                )}

                                <div className="overflow-x-auto">
                                    <table className="w-full border-collapse">
                                        <thead>
                                            <tr className="bg-gray-100 text-gray-700">
                                                <th className="p-3 text-left border">Course</th>
                                                <th className="p-3 text-center border">Year</th>
                                                <th className="p-3 text-center border">Caste</th>
                                                <th className="p-3 text-center border">Cutoff Score</th>
                                                <th className="p-3 text-center border">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cutoffs.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="p-6 text-center text-gray-500">No cutoff data available.</td>
                                                </tr>
                                            ) : (
                                                cutoffs.sort((a,b) => b.year - a.year).map(cutoff => (
                                                    <tr key={cutoff.id} className="border-b">
                                                        <td className="p-3 border text-gray-800">{cutoff.course}</td>
                                                        <td className="p-3 border text-center text-gray-600">{cutoff.year}</td>
                                                        <td className="p-3 border text-center font-semibold text-blue-600">{cutoff.caste}</td>
                                                        <td className="p-3 border text-center text-gray-800">{cutoff.score}</td>
                                                        <td className="p-3 border text-center">
                                                            <div className="flex justify-center gap-2">
                                                                <Button variant="outline" size="sm" onClick={() => handleEditCutoffInit(cutoff)}>Edit</Button>
                                                                <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => handleDeleteCutoff(cutoff.id)}>Delete</Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="gallery">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Image className="w-5 h-5 text-blue-600" />
                                    Gallery Management
                                </CardTitle>
                                <CardDescription>Upload photos and videos for students to see on your college profile.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {/* Upload Section */}
                                <div className="bg-gray-50 p-6 rounded-lg border mb-8">
                                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                                        <Plus className="w-4 h-4" />
                                        Upload New Media
                                    </h4>
                                    <div className="flex flex-wrap items-end gap-4">
                                        <div>
                                            <Label className="mb-1 block">Category</Label>
                                            <select
                                                value={galleryCategory}
                                                onChange={(e) => setGalleryCategory(e.target.value)}
                                                className="h-10 px-3 rounded-md border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                            >
                                                {GALLERY_CATEGORIES.map(cat => (
                                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <Label className="mb-1 block">Photo or Video</Label>
                                            <label className="inline-flex items-center gap-2 h-10 px-4 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors text-sm">
                                                <Upload className="w-4 h-4" />
                                                {galleryUploading ? "Uploading..." : "Choose File"}
                                                <input
                                                    type="file"
                                                    accept="image/*,video/*"
                                                    className="hidden"
                                                    disabled={galleryUploading}
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (!file) return;
                                                        try {
                                                            setGalleryUploading(true);
                                                            const formData = new FormData();
                                                            formData.append('file', file);
                                                            formData.append('college', college.id);
                                                            formData.append('category', galleryCategory);
                                                            formData.append('title', file.name.split('.')[0]);
                                                            const newMedia = await galleryService.upload(formData);
                                                            setGalleryMedia(prev => [newMedia, ...prev]);
                                                            alert("Media uploaded successfully!");
                                                        } catch (error) {
                                                            console.error("Upload failed", error);
                                                            alert("Failed to upload. Please try again.");
                                                        } finally {
                                                            setGalleryUploading(false);
                                                            e.target.value = '';
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Gallery Grid */}
                                {galleryMedia.length === 0 ? (
                                    <div className="text-center py-12 text-gray-500">
                                        <Image className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                        <p>No media uploaded yet.</p>
                                        <p className="text-sm mt-1">Upload photos and videos to showcase your college.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {galleryMedia.map((item) => (
                                            <div key={item.id} className="relative group rounded-lg overflow-hidden border shadow-sm">
                                                {item.media_type === 'video' ? (
                                                    <video
                                                        src={item.file_url || item.file}
                                                        className="w-full h-48 object-cover"
                                                        muted
                                                        preload="metadata"
                                                    />
                                                ) : (
                                                    <img
                                                        src={item.file_url || item.file}
                                                        alt={item.title || item.category}
                                                        className="w-full h-48 object-cover"
                                                    />
                                                )}
                                                <div className="absolute top-2 left-2">
                                                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">
                                                        {GALLERY_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                                                    </span>
                                                </div>
                                                <div className="absolute top-2 right-2">
                                                    {item.media_type === 'video' ? (
                                                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                                                            <Video className="w-3 h-3" /> Video
                                                        </span>
                                                    ) : (
                                                        <span className="bg-green-600 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                                                            <Image className="w-3 h-3" /> Photo
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="p-3 flex items-center justify-between bg-white">
                                                    <span className="text-sm text-gray-700 truncate">{item.title || 'Untitled'}</span>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                                                        onClick={async () => {
                                                            if (confirm("Delete this media?")) {
                                                                try {
                                                                    await galleryService.delete(item.id);
                                                                    setGalleryMedia(prev => prev.filter(m => m.id !== item.id));
                                                                } catch (error) {
                                                                    console.error("Delete failed", error);
                                                                    alert("Failed to delete.");
                                                                }
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Problems Tab */}
                    <TabsContent value="problems">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5 text-yellow-500" />
                                    Student Problem Reports
                                </CardTitle>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">
                                        Pending: {problems.filter(p => p.status === 'pending').length}
                                    </span>
                                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                        Resolved: {problems.filter(p => p.status === 'resolved').length}
                                    </span>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {problems.length === 0 ? (
                                    <div className="text-center py-12">
                                        <AlertTriangle className="w-10 h-10 mx-auto text-gray-300 mb-3" />
                                        <p className="text-gray-500">No problems reported yet.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {problems.map(problem => (
                                            <div
                                                key={problem.id}
                                                className={`border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow ${problem.status === 'resolved' ? 'border-green-200 bg-green-50/30' : 'border-yellow-200 bg-yellow-50/30'}`}
                                                onClick={() => { setSelectedProblem(problem); setShowResolveForm(false); setResolveData({ action_description: '' }); setResolveAttachments([]); }}
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[problem.problem_type] || TYPE_COLORS.others}`}>
                                                                {PROBLEM_TYPES.find(t => t.value === problem.problem_type)?.label || problem.problem_type}
                                                            </span>
                                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${problem.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                                {problem.status === 'resolved' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                                {problem.status === 'resolved' ? 'Action Taken' : 'Pending'}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-900">{problem.student_name}</p>
                                                        <p className="text-sm text-gray-600 line-clamp-2 mt-1">{problem.description}</p>
                                                    </div>
                                                    <div className="text-right ml-4 flex-shrink-0">
                                                        <p className="text-xs text-gray-400">{new Date(problem.created_at).toLocaleDateString()}</p>
                                                        {(problem.media || []).filter(m => !m.is_resolution).length > 0 && (
                                                            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1 justify-end">
                                                                <Image className="w-3 h-3" /> {(problem.media || []).filter(m => !m.is_resolution).length}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Problem Detail / Resolve Dialog */}
                    <Dialog open={!!selectedProblem} onOpenChange={() => setSelectedProblem(null)}>
                        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
                            {selectedProblem && (() => {
                                const complaintMedia = (selectedProblem.media || []).filter(m => !m.is_resolution);
                                const resolutionMedia = (selectedProblem.media || []).filter(m => m.is_resolution);
                                return (
                                    <>
                                        <DialogHeader>
                                            <DialogTitle className="text-lg font-bold text-gray-900">Problem Report</DialogTitle>
                                        </DialogHeader>
                                        <div className="space-y-4 mt-2">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${TYPE_COLORS[selectedProblem.problem_type] || TYPE_COLORS.others}`}>
                                                    {PROBLEM_TYPES.find(t => t.value === selectedProblem.problem_type)?.label}
                                                </span>
                                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${selectedProblem.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {selectedProblem.status === 'resolved' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                    {selectedProblem.status === 'resolved' ? 'Action Taken' : 'Pending'}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 mb-0.5">Reported by</p>
                                                <p className="text-sm font-semibold text-gray-900">{selectedProblem.student_name}</p>
                                                <p className="text-xs text-gray-400">{new Date(selectedProblem.created_at).toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-400 mb-1">Description</p>
                                                <p className="text-sm text-gray-700 whitespace-pre-line bg-gray-50 p-3 rounded-lg border">{selectedProblem.description}</p>
                                            </div>
                                            {complaintMedia.length > 0 && (
                                                <div>
                                                    <p className="text-xs text-gray-400 mb-2">Attached Evidence</p>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {complaintMedia.map(media => (
                                                            <div key={media.id} className="rounded-lg overflow-hidden border bg-gray-100 aspect-square">
                                                                {media.file_type === 'image' ? (
                                                                    <img src={media.file_url || media.file} alt="Evidence" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <video src={media.file_url || media.file} controls className="w-full h-full object-cover" />
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Resolution section */}
                                            {selectedProblem.status === 'resolved' && (
                                                <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                                                    <h4 className="text-sm font-semibold text-green-800 flex items-center gap-2 mb-2">
                                                        <CheckCircle className="w-4 h-4" /> Action Taken
                                                    </h4>
                                                    <p className="text-sm text-green-700 whitespace-pre-line">{selectedProblem.action_description}</p>
                                                    {selectedProblem.resolved_at && (
                                                        <p className="text-xs text-green-500 mt-2">Resolved on: {new Date(selectedProblem.resolved_at).toLocaleString()}</p>
                                                    )}
                                                    {resolutionMedia.length > 0 && (
                                                        <div className="mt-3 grid grid-cols-3 gap-2">
                                                            {resolutionMedia.map(media => (
                                                                <div key={media.id} className="rounded-lg overflow-hidden border border-green-200 aspect-square">
                                                                    {media.file_type === 'image' ? (
                                                                        <img src={media.file_url || media.file} alt="Resolution" className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <video src={media.file_url || media.file} controls className="w-full h-full object-cover" />
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Resolve form for pending problems */}
                                            {selectedProblem.status === 'pending' && !showResolveForm && (
                                                <Button className="w-full" onClick={() => setShowResolveForm(true)}>
                                                    <CheckCircle className="w-4 h-4 mr-2" /> Mark as Action Taken
                                                </Button>
                                            )}

                                            {selectedProblem.status === 'pending' && showResolveForm && (
                                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3">
                                                    <h4 className="text-sm font-semibold text-blue-800">Describe the action taken</h4>
                                                    <Textarea
                                                        required
                                                        placeholder="Describe what action was taken to resolve this problem..."
                                                        className="min-h-[100px] bg-white"
                                                        value={resolveData.action_description}
                                                        onChange={(e) => setResolveData({ action_description: e.target.value })}
                                                    />
                                                    <div>
                                                        <p className="text-xs text-blue-600 mb-1">Attach resolution evidence (optional)</p>
                                                        <label className="cursor-pointer flex items-center gap-2 bg-white border border-dashed border-blue-300 rounded-lg p-3 hover:border-blue-400 transition-colors">
                                                            <Upload className="w-4 h-4 text-blue-400" />
                                                            <span className="text-sm text-blue-500">Upload photos or video</span>
                                                            <input
                                                                type="file"
                                                                accept="image/*,video/*"
                                                                multiple
                                                                className="hidden"
                                                                onChange={(e) => {
                                                                    const files = Array.from(e.target.files);
                                                                    setResolveAttachments(prev => [...prev, ...files]);
                                                                    e.target.value = '';
                                                                }}
                                                            />
                                                        </label>
                                                        {resolveAttachments.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 mt-2">
                                                                {resolveAttachments.map((file, idx) => (
                                                                    <div key={idx} className="flex items-center gap-1.5 bg-white rounded-md px-2 py-1 text-xs text-gray-700 border">
                                                                        {file.type.startsWith('image/') ? <Image className="w-3 h-3 text-blue-500" /> : <Video className="w-3 h-3 text-purple-500" />}
                                                                        <span className="max-w-[100px] truncate">{file.name}</span>
                                                                        <button type="button" onClick={() => setResolveAttachments(prev => prev.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500">
                                                                            <X className="w-3 h-3" />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    {resolveError && <p className="text-xs text-red-500">{resolveError}</p>}
                                                    <div className="flex gap-2">
                                                        <Button
                                                            className="flex-1"
                                                            disabled={resolving || !resolveData.action_description.trim()}
                                                            onClick={async () => {
                                                                try {
                                                                    setResolving(true);
                                                                    setResolveError('');
                                                                    const formData = new FormData();
                                                                    formData.append('action_description', resolveData.action_description);
                                                                    resolveAttachments.forEach(file => {
                                                                        formData.append('resolution_media', file);
                                                                    });
                                                                    await problemService.resolve(selectedProblem.id, formData);
                                                                    alert('Problem marked as resolved!');
                                                                    setSelectedProblem(null);
                                                                    // Refresh problems
                                                                    const data = await problemService.getAll();
                                                                    setProblems(data);
                                                                } catch (error) {
                                                                    console.error('Failed to resolve problem', error);
                                                                    setResolveError(error.response?.data?.detail || 'Failed to resolve. Please try again.');
                                                                } finally {
                                                                    setResolving(false);
                                                                }
                                                            }}
                                                        >
                                                            {resolving ? 'Submitting...' : 'Confirm Resolution'}
                                                        </Button>
                                                        <Button variant="outline" onClick={() => { setShowResolveForm(false); setResolveError(''); }}>Cancel</Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                );
                            })()}
                        </DialogContent>
                    </Dialog>
                </Tabs>
            </main>

            {/* Logout Confirmation Dialog */}
            <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
                <DialogContent className="sm:max-w-xs">
                    <DialogHeader>
                        <DialogTitle className="text-lg">Do you want to Log out?</DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-end gap-3 mt-4">
                        <Button variant="outline" onClick={() => setIsLogoutDialogOpen(false)}>
                            No
                        </Button>
                        <Button variant="destructive" onClick={() => { setIsLogoutDialogOpen(false); onLogout(); }}>
                            Yes
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Account Settings Dialog */}
            <Dialog open={isAccountSettingsOpen} onOpenChange={setIsAccountSettingsOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <Settings className="w-5 h-5 text-blue-600" />
                            Account Settings
                        </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 mt-4">
                        {/* User Info */}
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg font-bold">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-900">{user.username}</p>
                                    <p className="text-sm text-gray-500">College Admin</p>
                                </div>
                            </div>
                        </div>

                        {/* Change Password Option */}
                        <button
                            className="w-full flex items-center gap-4 p-4 rounded-lg border hover:bg-blue-50 hover:border-blue-200 transition-colors text-left group"
                            onClick={() => {
                                setIsAccountSettingsOpen(false);
                                setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                setPasswordError('');
                                setPasswordSuccess('');
                                setIsChangePasswordOpen(true);
                            }}
                        >
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                <KeyRound className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">Change Password</p>
                                <p className="text-sm text-gray-500">Update your account password</p>
                            </div>
                        </button>

                        {/* Delete College Profile Option */}
                        <button
                            className="w-full flex items-center gap-4 p-4 rounded-lg border border-red-200 hover:bg-red-50 transition-colors text-left group"
                            onClick={() => {
                                setIsAccountSettingsOpen(false);
                                setIsDeleteConfirmOpen(true);
                            }}
                        >
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
                                <Trash2 className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="font-medium text-red-700">Delete College Profile</p>
                                <p className="text-sm text-red-400">Permanently remove all college data</p>
                            </div>
                        </button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Change Password Dialog */}
            <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg flex items-center gap-2">
                            <KeyRound className="w-5 h-5 text-blue-600" />
                            Change Password
                        </DialogTitle>
                    </DialogHeader>
                    <form
                        className="space-y-4 mt-4"
                        onSubmit={async (e) => {
                            e.preventDefault();
                            setPasswordError('');
                            setPasswordSuccess('');

                            if (passwordData.newPassword !== passwordData.confirmPassword) {
                                setPasswordError('New passwords do not match.');
                                return;
                            }
                            if (passwordData.newPassword.length < 6) {
                                setPasswordError('New password must be at least 6 characters.');
                                return;
                            }

                            try {
                                setPasswordLoading(true);
                                const result = await authService.changePassword(passwordData.oldPassword, passwordData.newPassword);
                                // Update the token in localStorage
                                if (result.token) {
                                    localStorage.setItem('token', result.token);
                                }
                                setPasswordSuccess('Password changed successfully!');
                                setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
                                setTimeout(() => setIsChangePasswordOpen(false), 1500);
                            } catch (error) {
                                setPasswordError(error.response?.data?.error || 'Failed to change password. Please try again.');
                            } finally {
                                setPasswordLoading(false);
                            }
                        }}
                    >
                        <div>
                            <Label>Current Password</Label>
                            <div className="relative mt-1">
                                <Input
                                    type={showOldPassword ? 'text' : 'password'}
                                    required
                                    value={passwordData.oldPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                                    placeholder="Enter current password"
                                />
                                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowOldPassword(!showOldPassword)}>
                                    {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <Label>New Password</Label>
                            <div className="relative mt-1">
                                <Input
                                    type={showNewPassword ? 'text' : 'password'}
                                    required
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                    placeholder="Enter new password"
                                />
                                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowNewPassword(!showNewPassword)}>
                                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <Label>Confirm New Password</Label>
                            <Input
                                type="password"
                                required
                                className="mt-1"
                                value={passwordData.confirmPassword}
                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                placeholder="Confirm new password"
                            />
                        </div>

                        {passwordError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                                {passwordError}
                            </div>
                        )}
                        {passwordSuccess && (
                            <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg">
                                ✓ {passwordSuccess}
                            </div>
                        )}

                        <div className="flex justify-end gap-3 pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsChangePasswordOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={passwordLoading}>
                                {passwordLoading ? 'Changing...' : 'Change Password'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete College Confirmation Dialog */}
            <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg flex items-center gap-2 text-red-700">
                            <AlertTriangle className="w-5 h-5" />
                            Delete College Profile
                        </DialogTitle>
                    </DialogHeader>
                    <div className="mt-4 space-y-4">
                        <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                            <p className="text-red-800 font-medium mb-2">This action cannot be undone!</p>
                            <p className="text-red-600 text-sm">
                                Deleting the college profile will permanently remove:
                            </p>
                            <ul className="text-red-600 text-sm mt-2 ml-4 list-disc space-y-1">
                                <li>All college details and description</li>
                                <li>All courses and branches</li>
                                <li>All cutoff data</li>
                                <li>All gallery photos and videos</li>
                                <li>All student reviews</li>
                                <li>All placement information</li>
                            </ul>
                        </div>

                        <p className="text-gray-700 text-sm font-medium">
                            Are you sure you want to delete <strong>{college?.name}</strong>?
                        </p>

                        <div className="flex justify-end gap-3 pt-2">
                            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)} disabled={deleteLoading}>
                                No, Keep It
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={deleteLoading}
                                onClick={async () => {
                                    try {
                                        setDeleteLoading(true);
                                        await collegeService.delete(college.id);
                                        // Clear college_id from local user data
                                        const updatedUser = { ...user, college_id: null };
                                        localStorage.setItem('user', JSON.stringify(updatedUser));
                                        setIsDeleteConfirmOpen(false);
                                        alert('College profile has been permanently deleted.');
                                        window.location.reload();
                                    } catch (error) {
                                        console.error('Failed to delete college', error);
                                        alert('Failed to delete college profile. Please try again.');
                                    } finally {
                                        setDeleteLoading(false);
                                    }
                                }}
                            >
                                {deleteLoading ? 'Deleting...' : 'Yes, Delete Everything'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Banner Image Dialog */}
            <Dialog open={!!imageToDelete} onOpenChange={(open) => !open && setImageToDelete(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="text-lg">Delete Photo?</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                        <p className="text-gray-700">Are you sure you want to delete this photo from the carousel?</p>
                        <div className="flex justify-end gap-3 pt-6">
                            <Button variant="outline" onClick={() => setImageToDelete(null)} disabled={bannerUploading}>
                                No
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteBannerImage} disabled={bannerUploading}>
                                {bannerUploading ? 'Deleting...' : 'Yes, Delete'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

        </div>
    );
}
