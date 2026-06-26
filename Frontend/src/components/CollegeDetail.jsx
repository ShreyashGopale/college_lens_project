import { Star, MapPin, ArrowLeft, Home, Wifi, Book, Trophy, ThumbsUp, ThumbsDown, MessageCircle, User, Image as ImageIcon, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { collegeService, galleryService, reviewService } from "../services/api";
import { StudentRegisterModal } from "./StudentRegisterModal";
import { LoginDialog } from "./auth/LoginDialog";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";

export function CollegeDetail({ collegeId, onBack, user, onLogin, initialTab = "info" }) {
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [collegeId, initialTab]);
  const [expandedComments, setExpandedComments] = useState({});
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [galleryData, setGalleryData] = useState([]);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);

  useEffect(() => {
    const fetchCollegeDetail = async () => {
      try {
        const data = await collegeService.getDetail(collegeId);

        // Transform API data to match component structure
        const transformed = {
          id: data.id,
          name: data.name.substring(0, 4), // Approximation for short name
          fullName: data.name,
          location: data.location,
          rating: data.average_rating || 0,
          yearEstablished: data.established_year,
          address: data.location, // Approximate

          // Adapting arrays
          coursesOffered: data.courses || [],
          facilities: data.facilities ? data.facilities.map(f => ({ ...f, available: true })) : [],
          images: data.image ? [data.image] : ["https://images.unsplash.com/photo-1562774053-701939374585?w=1200"],

          // Reviews from API
          reviews: data.reviews ? data.reviews.map(r => ({
            id: r.id,
            studentName: r.user.username,
            isAnonymous: false, // API doesn't have this yet, assume false
            rating: r.rating,
            date: new Date(r.created_at).toLocaleDateString(),
            reviewText: r.text,
            likes: 0,
            dislikes: 0,
            comments: r.comments ? r.comments.length : 0
          })) : [],

          // Mission & Vision from API
          vision: data.vision || "Vision statement not available.",
          mission: data.mission || "Mission statement not available.",
          hostelAvailable: data.hostel_available || false,
          hostelFees: data.hostel_fees || "",
          busAvailable: data.bus_available || false,
          cutoffs: data.cutoffs || [],
          placements: []
        };
        setCollege(transformed);
      } catch (error) {
        console.error("Failed to fetch college detail", error);
      } finally {
        setLoading(false);
      }
    };

    if (collegeId) {
      fetchCollegeDetail();
    }
  }, [collegeId]);

  // Fetch gallery data
  useEffect(() => {
    const fetchGallery = async () => {
      if (!collegeId) return;
      try {
        const data = await galleryService.getByCollege(collegeId);
        setGalleryData(data);
      } catch (error) {
        console.error("Failed to fetch gallery", error);
      }
    };
    fetchGallery();
  }, [collegeId]);

  const [reviewRating, setReviewRating] = useState(0);
  const [sentimentData, setSentimentData] = useState(null);
  const [sentimentLoading, setSentimentLoading] = useState(false);

  useEffect(() => {
    const fetchSentiment = async () => {
      if (!collegeId) return;
      setSentimentLoading(true);
      try {
        const data = await reviewService.getSentiment(collegeId);
        setSentimentData(data);
      } catch (error) {
        console.error("Sentiment fetch failed", error);
      } finally {
        setSentimentLoading(false);
      }
    };
    fetchSentiment();
  }, [collegeId]);
  const [reviewText, setReviewText] = useState("");
  const [reviewCourse, setReviewCourse] = useState("");
  const [reviewCategory, setReviewCategory] = useState("other");
  const [reviewImages, setReviewImages] = useState([]);
  const [isAnonymousReview, setIsAnonymousReview] = useState(false);

  // Check if user is logged in and registered for THIS specific college as a student
  const isLoggedIn = !!user;
  const currentUserName = user?.username || "Student";
  const isRegisteredForThisCollege = isLoggedIn && String(user?.college_id) === String(college?.id) && user?.role === 'student';

  // Mock comments data for reviews
  const mockComments = {
    1: [
      { id: 1, userName: "Mohit Singh", isAnonymous: false, date: "Oct 16, 2024", text: "I completely agree! The faculty here is exceptional and really cares about student success.", sentiment: 'positive' },
      { id: 2, userName: "Anonymous", isAnonymous: true, date: "Oct 17, 2024", text: "While I agree the faculty is good, I feel the course material could be updated more frequently.", sentiment: 'negative' },
      { id: 3, userName: "Sneha Patel", isAnonymous: false, date: "Oct 18, 2024", text: "Great review! The peer learning aspect is what sets this college apart.", sentiment: 'positive' }
    ],
    2: [
      { id: 1, userName: "Rahul Kumar", isAnonymous: false, date: "Sep 29, 2024", text: "Thanks for the honest review. The fees are indeed high but worth it for the experience.", sentiment: 'neutral' },
      { id: 2, userName: "Anonymous", isAnonymous: true, date: "Sep 30, 2024", text: "I disagree about the workload being overwhelming. It's challenging but manageable with proper time management.", sentiment: 'negative' },
      { id: 3, userName: "Priyanka Joshi", isAnonymous: false, date: "Oct 1, 2024", text: "The facilities mentioned are indeed top-notch. The library is my favorite spot on campus!", sentiment: 'positive' }
    ],
    3: [
      { id: 1, userName: "Anonymous", isAnonymous: true, date: "Aug 11, 2024", text: "Could you share more about the research opportunities available?", sentiment: 'neutral' },
      { id: 2, userName: "Arvind Sharma", isAnonymous: false, date: "Aug 12, 2024", text: "Excellent insights! The research ecosystem here is truly world-class.", sentiment: 'positive' }
    ],
    4: [
      { id: 1, userName: "Kavya Reddy", isAnonymous: false, date: "Jul 23, 2024", text: "I wish there were more international exchange opportunities too. That's one area for improvement.", sentiment: 'negative' },
      { id: 2, userName: "Anonymous", isAnonymous: true, date: "Jul 24, 2024", text: "The clubs and activities really make campus life vibrant. Great point!", sentiment: 'positive' },
      { id: 3, userName: "Nikhil Verma", isAnonymous: false, date: "Jul 25, 2024", text: "The competition is indeed healthy. It pushes you to be your best.", sentiment: 'positive' }
    ],
    5: [
      { id: 1, userName: "Deepak Gupta", isAnonymous: false, date: "Jun 6, 2024", text: "The Executive MBA program sounds intense! How did you manage work-life balance?", sentiment: 'neutral' },
      { id: 2, userName: "Anonymous", isAnonymous: true, date: "Jun 7, 2024", text: "I heard the placement support is exceptional. Thanks for confirming!", sentiment: 'positive' }
    ]
  };

  const toggleComments = (reviewId) => {
    setExpandedComments(prev => ({
      ...prev,
      [reviewId]: !prev[reviewId]
    }));
  };

  // Gallery images
  const galleryImages = [
    { id: 1, category: "Classroom", url: "https://images.unsplash.com/photo-1606761568499-6d2451b23c66?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwY2xhc3Nyb29tJTIwc3R1ZGVudHN8ZW58MXx8fHwxNzYyOTg3NTUwfDA&ixlib=rb-4.1.0&q=80&w=1080", title: "Modern Classroom" },
    { id: 2, category: "Campus", url: "https://images.unsplash.com/photo-1631599143424-5bc234fbebf1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwY2FtcHVzJTIwYnVpbGRpbmd8ZW58MXx8fHwxNzYzMDA3NzczfDA&ixlib=rb-4.1.0&q=80&w=1080", title: "Campus View" },
    { id: 3, category: "Hostel", url: "https://images.unsplash.com/photo-1725779333925-1df900a8e1bb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwaG9zdGVsJTIwcm9vbXxlbnwxfHx8fDE3NjMwMTY2MzB8MA&ixlib=rb-4.1.0&q=80&w=1080", title: "Hostel Room" },
    { id: 4, category: "Canteen", url: "https://images.unsplash.com/photo-1685879226944-30c32b186aa7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwY2FmZXRlcmlhJTIwY2FudGVlbnxlbnwxfHx8fDE3NjMwMTY2MzB8MA&ixlib=rb-4.1.0&q=80&w=1080", title: "College Cafeteria" },
    { id: 5, category: "Seminar Hall", url: "https://images.unsplash.com/photo-1758413350815-7b06dbbfb9a7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzZW1pbmFyJTIwaGFsbCUyMGF1ZGl0b3JpdW18ZW58MXx8fHwxNzYzMDE2NjMwfDA&ixlib=rb-4.1.0&q=80&w=1080", title: "Seminar Hall" },
    { id: 6, category: "Ground", url: "https://images.unsplash.com/photo-1639586827570-e1a3268aecaf?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwc3BvcnRzJTIwZ3JvdW5kfGVufDF8fHx8MTc2MzAxNjYzMXww&ixlib=rb-4.1.0&q=80&w=1080", title: "Sports Ground" },
    { id: 7, category: "Library", url: "https://images.unsplash.com/photo-1501503069356-3c6b82a17d89?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwbGlicmFyeXxlbnwxfHx8fDE3NjMwMDA1NTF8MA&ixlib=rb-4.1.0&q=80&w=1080", title: "College Library" },
    { id: 8, category: "Laboratory", url: "https://images.unsplash.com/photo-1562411403-f583472c8e87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xsZWdlJTIwbGFib3JhdG9yeXxlbnwxfHx8fDE3NjMwMDcyNDh8MA&ixlib=rb-4.1.0&q=80&w=1080", title: "Science Laboratory" }
  ];

  const GALLERY_CATEGORIES = [
    { value: 'all', label: 'All' },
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

  const filteredGallery = galleryFilter === 'all'
    ? galleryData
    : galleryData.filter(item => item.category === galleryFilter);

  // Filter static fallback images by category too
  const filteredStaticImages = galleryFilter === 'all'
    ? galleryImages
    : galleryImages.filter(img => img.category.toLowerCase().replace(/\s+/g, '_') === galleryFilter);

  // Lightbox helpers
  const openLightbox = (clickedItem, allItems, isStatic = false) => {
    // Get all images of the same category
    const category = isStatic
      ? clickedItem.category.toLowerCase().replace(/\s+/g, '_')
      : clickedItem.category;
    const sameCategoryItems = allItems.filter(item => {
      const itemCat = isStatic
        ? item.category.toLowerCase().replace(/\s+/g, '_')
        : item.category;
      return itemCat === category;
    });
    // Only include images, not videos
    const imageItems = sameCategoryItems.filter(item =>
      isStatic ? true : item.media_type !== 'video'
    );
    const urls = imageItems.map(item =>
      isStatic ? item.url : (item.file_url || item.file)
    );
    const clickedUrl = isStatic
      ? clickedItem.url
      : (clickedItem.file_url || clickedItem.file);
    const idx = urls.indexOf(clickedUrl);
    setLightboxImages(urls);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setLightboxOpen(true);
  };

  const lightboxPrev = () => {
    setLightboxIndex(prev => (prev - 1 + lightboxImages.length) % lightboxImages.length);
  };

  const lightboxNext = () => {
    setLightboxIndex(prev => (prev + 1) % lightboxImages.length);
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') lightboxPrev();
      if (e.key === 'ArrowRight') lightboxNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, lightboxImages.length]);

  const bannerImages = galleryData.filter(item => item.file && (item.file.endsWith('.jpg') || item.file.endsWith('.jpeg') || item.file.endsWith('.png') || item.file.endsWith('.webp') || item.file.endsWith('.gif') || item.category === 'campus'));
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Auto-rotate banner images
  useEffect(() => {
    if (bannerImages.length > 1) {
        const timer = setInterval(() => {
            setCurrentBannerIndex((prev) => (prev === bannerImages.length - 1 ? 0 : prev + 1));
        }, 5000);
        return () => clearInterval(timer);
    }
  }, [bannerImages.length]);

  if (loading || !college) {
    return <div className="min-h-screen flex items-center justify-center">Loading college details...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Image and College Info */}
      <div className={`relative overflow-hidden ${bannerImages.length > 0 ? 'bg-black' : 'bg-white shadow-sm'}`}>
        {/* Carousel Background */}
        {bannerImages.length > 0 ? (
          <>
            {bannerImages.map((img, index) => (
              <div
                key={img.id}
                className="absolute inset-0 transition-opacity duration-700 ease-in-out cursor-pointer"
                style={{ opacity: index === currentBannerIndex ? 1 : 0 }}
                onClick={() => openLightbox(img, galleryData)}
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
        ) : (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
            <span className="text-gray-400">No banner images available</span>
          </div>
        )}

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-20">
          <Button variant="secondary" onClick={onBack} className="gap-2 bg-white/80 hover:bg-white text-gray-900 shadow-sm backdrop-blur-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </div>

        {/* Foreground Content */}
        <div className="relative z-10 p-6 flex flex-col md:flex-row md:items-end justify-between gap-6" style={bannerImages.length > 0 ? { minHeight: '340px' } : { minHeight: '200px' }}>
          
          <div className="flex flex-col items-start gap-3 mt-auto">
            {/* College Logo */}
            <div className={`relative flex-shrink-0 overflow-hidden ${bannerImages.length > 0 ? 'rounded-xl border-2 border-white/30 shadow-lg' : 'rounded-lg border'}`} style={{ width: '120px', height: '120px', minWidth: '120px', minHeight: '120px', maxWidth: '120px', maxHeight: '120px' }}>
              {college.images && college.images[0] ? (
                <img
                  src={college.images[0]}
                  alt={college.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100">
                  <span className="text-3xl font-bold text-blue-900">{college.name}</span>
                </div>
              )}
            </div>

            {/* College Info & Rating */}
            <div className="flex flex-col items-start gap-2">
              <h1 className={`text-xl md:text-2xl font-bold px-4 py-1.5 rounded-full inline-block ${bannerImages.length > 0 ? 'bg-white text-gray-900 shadow-md' : 'text-gray-900'}`}>
                {college.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <p className={`flex items-center gap-1 text-sm px-3 py-1.5 rounded-full ${bannerImages.length > 0 ? 'bg-black/60 backdrop-blur-md text-white' : 'text-gray-500 border bg-gray-50'}`}>
                  <MapPin className="w-4 h-4" /> {college.location}
                </p>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${bannerImages.length > 0 ? 'bg-white shadow-md text-gray-900 font-bold' : 'bg-white border text-gray-900 font-bold'}`}>
                  <Star className="w-4 h-4 fill-current text-yellow-500" />
                  <span className="text-sm">{college.rating || "0.0"} / 5</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Button - aligned to right on desktop */}
          <div className="flex flex-col items-end gap-3 shrink-0 self-end">
            {isRegisteredForThisCollege ? (
              <Button
                onClick={() => {
                  setActiveTab("reviews");
                  setIsWriteReviewOpen(true);
                }}
                className={`gap-2 w-full md:w-auto shadow-md ${bannerImages.length > 0 ? 'bg-yellow-400 text-yellow-950 hover:bg-yellow-500' : 'bg-yellow-400 text-yellow-900'}`}
              >
                <Plus className="w-4 h-4" />
                Write Review
              </Button>
            ) : !isLoggedIn ? (
              <div className="flex flex-col gap-2 w-full md:w-auto p-4 rounded-xl backdrop-blur-md bg-white/10 border border-white/20 shadow-lg">
                <Button 
                  onClick={() => setShowRegisterModal(true)}
                  className="bg-blue-600 text-white hover:bg-blue-700 shadow-md w-full"
                >
                  Create Student Account
                </Button>
                <p className={`text-xs text-center ${bannerImages.length > 0 ? 'text-white/80' : 'text-gray-600'}`}>
                  Already a student here? <button onClick={() => setIsLoginDialogOpen(true)} className={`${bannerImages.length > 0 ? 'text-blue-300' : 'text-blue-600'} hover:underline font-medium`}>Login</button>
                </p>
              </div>
            ) : null}
          </div>

        </div>
      </div>

      {/* Navigation Tabs and Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Navigation Tabs */}
        <div className="bg-white border-b sticky top-0 z-10">
          <div className="container mx-auto px-6">
            <TabsList className="w-full justify-start h-auto p-0 bg-transparent rounded-none border-b-0">
              <TabsTrigger
                value="info"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Info
              </TabsTrigger>
              <TabsTrigger
                value="courses"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Courses & Fees
              </TabsTrigger>
              <TabsTrigger
                value="facility"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Facility
              </TabsTrigger>
              <TabsTrigger
                value="placements"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Placements & Cutoff
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Reviews
              </TabsTrigger>
              <TabsTrigger
                value="gallery"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent"
              >
                Gallery
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-6 py-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xl text-gray-900">{college.fullName}</h2>
              <span className="text-blue-600">›</span>
              <span className="text-gray-600">Details</span>
            </div>

            <TabsContent value="info" className="mt-0">
              <Card className="mb-6">
                <CardContent className="p-8">
                  {/* Vision */}
                  <div className="mb-8">
                    <h3 className="text-2xl text-blue-900 mb-4 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Vision
                    </h3>
                    <p className="text-gray-600 leading-relaxed text-lg italic border-l-4 border-blue-200 pl-6 py-2 bg-blue-50/50">
                      {college.vision}
                    </p>
                  </div>

                  {/* Mission */}
                  <div className="mb-8">
                    <h3 className="text-2xl text-blue-900 mb-4 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Mission
                    </h3>
                    <p className="text-gray-600 leading-relaxed text-lg italic border-l-4 border-blue-200 pl-6 py-2 bg-blue-50/50">
                      {college.mission}
                    </p>
                  </div>

                  {/* Year of Establishment */}
                  <div className="mb-8">
                    <h3 className="text-2xl text-blue-900 mb-4 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Year of Establishment
                    </h3>
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border-l-4 border-blue-600">
                      <p className="text-4xl text-blue-900">{college.yearEstablished}</p>
                      <p className="text-gray-600 mt-2">
                        Over {new Date().getFullYear() - college.yearEstablished} years of excellence in education
                      </p>
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <h3 className="text-2xl text-blue-900 mb-4 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Address
                    </h3>
                    <div className="bg-gray-50 p-6 rounded-lg border-l-4 border-blue-600 flex items-start gap-3">
                      <MapPin className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                      <p className="text-gray-700 text-lg">{college.address}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="courses" className="mt-0">
              <Card className="mb-6">
                <CardContent className="p-8">
                  {/* Courses Offered */}
                  <div className="mb-8">
                    <h3 className="text-2xl text-blue-900 mb-6 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Courses Offered
                    </h3>
                    <div className="space-y-6">
                      {Array.from(new Set(college.coursesOffered.map(c => c.degree_type || 'B.E/B.TECH'))).map(type => {
                          const typeCourses = college.coursesOffered.filter(c => (c.degree_type || 'B.E/B.TECH') === type);
                          if (typeCourses.length === 0) return null;
                          
                          return (
                              <div key={type} className="border-l-4 border-blue-600 pl-4 py-2 bg-white rounded-lg shadow-sm border border-gray-100">
                                  <h4 className="text-xl font-bold text-blue-900 mb-4">{type} Programs</h4>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {typeCourses.map((course, index) => (
                                          <div key={index} className="p-4 bg-gray-50 rounded-lg border">
                                              <h5 className="font-bold text-lg text-gray-900 mb-2">{course.name}</h5>
                                              <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                                                  <p><strong>Duration:</strong> {course.duration}</p>
                                                  <p><strong>Fees:</strong> {course.fee || 'N/A'}</p>
                                                  <p><strong>Avg Package:</strong> {course.average_package ? `${course.average_package}` : 'N/A'}</p>
                                                  <p><strong>Strength:</strong> {course.number_of_students || 'N/A'}</p>
                                                  <p><strong>Est. Year:</strong> {course.established_year || 'N/A'}</p>
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          );
                      })}
                      {college.coursesOffered.length === 0 && (
                          <div className="text-center py-8 text-gray-500">No courses listed yet.</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="facility" className="mt-0">
              <Card className="mb-6">
                <CardContent className="p-8">
                  <h3 className="text-2xl text-blue-900 mb-6 flex items-center gap-2">
                    <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                    Available Facilities
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Hostel Facility */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border-l-4 border-blue-600">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                          <Home className="w-6 h-6 text-white" />
                        </div>
                        <h4 className="text-xl text-blue-900">Hostel Facility</h4>
                      </div>
                      <div className="space-y-2">
                        <p className="text-gray-700">
                          <span className="text-blue-900">Available:</span>
                          <span className={`ml-2 ${college.hostelAvailable ? "text-green-600" : "text-red-600"}`}>
                            {college.hostelAvailable ? "Yes" : "No"}
                          </span>
                        </p>
                        {college.hostelAvailable && college.hostelFees && (
                          <p className="text-gray-700">
                            <span className="text-blue-900">Fees:</span>
                            <span className="ml-2 text-gray-900">{college.hostelFees}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Bus Facility */}
                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border-l-4 border-green-600">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                        </div>
                        <h4 className="text-xl text-green-900">Bus Facility</h4>
                      </div>
                      <p className="text-gray-700">
                        <span className="text-green-900">Available:</span>
                        <span className={`ml-2 ${college.busAvailable ? "text-green-600" : "text-red-600"}`}>
                          {college.busAvailable ? "Yes" : "No"}
                        </span>
                      </p>
                      {college.busAvailable && (
                        <p className="text-sm text-gray-500 mt-2">Bus fees depends on route</p>
                      )}
                    </div>

                    {/* Additional Facilities */}
                    {college.facilities && college.facilities.map((facility, index) => (
                      <div key={index} className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border-l-4 border-purple-600">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                            {facility.name.toLowerCase().includes('library') ? (
                              <Book className="w-6 h-6 text-white" />
                            ) : facility.name.toLowerCase().includes('wifi') || facility.name.toLowerCase().includes('internet') ? (
                              <Wifi className="w-6 h-6 text-white" />
                            ) : facility.name.toLowerCase().includes('sports') ? (
                              <Trophy className="w-6 h-6 text-white" />
                            ) : (
                              <Star className="w-6 h-6 text-white" />
                            )}
                          </div>
                          <h4 className="text-xl text-purple-900">{facility.name}</h4>
                        </div>
                        <div className="space-y-2">
                          <p className="text-gray-700">
                            <span className="text-purple-900">Available:</span>
                            <span className={`ml-2 ${facility.available ? "text-green-600" : "text-red-600"}`}>
                              {facility.available ? "Yes" : "No"}
                            </span>
                          </p>
                          {facility.description && (
                            <p className="text-gray-600 text-sm mt-2">{facility.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="placements" className="mt-0">
              <div className="space-y-6">
                {/* Cutoff Section */}
                <Card>
                  <CardContent className="p-8">
                    <h3 className="text-2xl text-blue-900 mb-6 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Admission Cutoff (Last 3 Years)
                    </h3>

                    {college.cutoffs && college.cutoffs.length > 0 ? (
                      <div className="space-y-6">
                        {/* Group cutoffs by course */}
                        {Array.from(new Set(college.cutoffs.map(c => c.course))).map(courseName => {
                          const courseCutoffs = college.cutoffs?.filter(c => c.course === courseName) || [];
                          
                          // Pivot logic to group by year and flatten caste scores
                          const years = Array.from(new Set(courseCutoffs.map(c => c.year))).sort((a, b) => b - a);
                          const pivotedData = years.map(year => {
                              const yearData = courseCutoffs.filter(c => c.year === year);
                              return {
                                  year,
                                  general: yearData.find(c => c.caste === 'General')?.score || '-',
                                  obc: yearData.find(c => c.caste === 'OBC')?.score || '-',
                                  sc: yearData.find(c => c.caste === 'SC')?.score || '-',
                                  st: yearData.find(c => c.caste === 'ST')?.score || '-',
                              };
                          });

                          return (
                            <div key={courseName} className="border-l-4 border-blue-600 pl-6 py-2">
                              <h4 className="text-xl text-blue-900 mb-4">{courseName}</h4>
                              <div className="overflow-x-auto">
                                <table className="w-full border-collapse">
                                  <thead>
                                    <tr className="bg-blue-600 text-white">
                                      <th className="p-3 text-left">Year</th>
                                      <th className="p-3 text-center">General</th>
                                      <th className="p-3 text-center">OBC</th>
                                      <th className="p-3 text-center">SC</th>
                                      <th className="p-3 text-center">ST</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {pivotedData.map((row, index) => (
                                      <tr key={index} className={index % 2 === 0 ? "bg-blue-50" : "bg-white"}>
                                        <td className="p-3 text-blue-900">{row.year}</td>
                                        <td className="p-3 text-center text-gray-700">{row.general}</td>
                                        <td className="p-3 text-center text-gray-700">{row.obc}</td>
                                        <td className="p-3 text-center text-gray-700">{row.sc}</td>
                                        <td className="p-3 text-center text-gray-700">{row.st}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">Cutoff data not available</p>
                    )}
                  </CardContent>
                </Card>

                {/* Placement Section */}
                <Card>
                  <CardContent className="p-8">
                    <h3 className="text-2xl text-blue-900 mb-6 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Placement Statistics (Last 3 Years)
                    </h3>

                    {college.placements && college.placements.length > 0 ? (
                      <div className="space-y-8">
                        {/* Placement Rate Chart */}
                        <div>
                          <h4 className="text-lg text-gray-700 mb-4">Placement Rate Trend</h4>
                          <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={[...college.placements].sort((a, b) => a.year - b.year)}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="year" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Line
                                type="monotone"
                                dataKey="placementRate"
                                stroke="#2563eb"
                                strokeWidth={3}
                                name="Placement Rate (%)"
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Package Comparison Chart */}
                        <div>
                          <h4 className="text-lg text-gray-700 mb-4">Package Comparison (in LPA)</h4>
                          <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={[...college.placements].sort((a, b) => a.year - b.year)}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="year" />
                              <YAxis />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="averagePackage" fill="#3b82f6" name="Average Package" />
                              <Bar dataKey="highestPackage" fill="#10b981" name="Highest Package" />
                              <Bar dataKey="medianPackage" fill="#f59e0b" name="Median Package" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Placement Summary Table */}
                        <div>
                          <h4 className="text-lg text-gray-700 mb-4">Detailed Placement Data</h4>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                              <thead>
                                <tr className="bg-blue-600 text-white">
                                  <th className="p-3 text-left">Year</th>
                                  <th className="p-3 text-center">Placement Rate</th>
                                  <th className="p-3 text-center">Average Package</th>
                                  <th className="p-3 text-center">Highest Package</th>
                                  <th className="p-3 text-center">Median Package</th>
                                </tr>
                              </thead>
                              <tbody>
                                {[...college.placements].sort((a, b) => b.year - a.year).map((placement, index) => (
                                  <tr key={index} className={index % 2 === 0 ? "bg-blue-50" : "bg-white"}>
                                    <td className="p-3 text-blue-900">{placement.year}</td>
                                    <td className="p-3 text-center text-gray-700">{placement.placementRate}%</td>
                                    <td className="p-3 text-center text-gray-700">₹{placement.averagePackage} LPA</td>
                                    <td className="p-3 text-center text-green-600">₹{placement.highestPackage} LPA</td>
                                    <td className="p-3 text-center text-gray-700">₹{placement.medianPackage} LPA</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-8">Placement data not available</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
              <Card>
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl text-blue-900 flex items-center gap-2">
                      <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                      Student Reviews
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                        <span className="text-xl">{college.rating}/5</span>
                        <span className="text-sm">({college.reviews?.length || 0} reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Sentiment WordCloud Section */}
                  {sentimentLoading && (
                    <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center text-gray-500">Loading sentiment analysis...</div>
                  )}
                  {sentimentData && !sentimentLoading && (
                    <div className="mb-8 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                      <h4 className="text-lg text-blue-900 mb-4">
                        Review Sentiment Analysis
                        <span className="text-sm text-gray-500 ml-2">({sentimentData.total_reviews} reviews)</span>
                      </h4>
                      <img src={`data:image/png;base64,${sentimentData.wordcloud_image}`} alt="Word Cloud" className="w-full rounded-lg shadow-sm mb-4" />
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(sentimentData.word_sentiments).slice(0, 20).map(([word, data]) => (
                          <span key={word} className={`px-3 py-1 rounded-full text-sm font-medium ${
                            data.sentiment === "positive" ? "bg-green-100 text-green-800 border border-green-200"
                            : data.sentiment === "negative" ? "bg-red-100 text-red-800 border border-red-200"
                            : "bg-gray-100 text-gray-700 border border-gray-200"}`}>
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Write Review Button - Only for registered students */}
                  {isRegisteredForThisCollege ? (
                    <div className="mb-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-blue-900 mb-1">Share Your Experience</h4>
                          <p className="text-sm text-gray-600">
                            As a registered student of {college.name}, you can write a review
                          </p>
                        </div>
                        <Button
                          onClick={() => setIsWriteReviewOpen(true)}
                          className="bg-yellow-400 text-black hover:bg-yellow-500 gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Write Review
                        </Button>
                      </div>
                    </div>
                  ) : !isLoggedIn ? (
                    <div className="mb-8 p-6 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-gray-900 mb-1">Verify Your Student Status</h4>
                          <p className="text-sm text-gray-600">
                            Create a student account for {college.name} to write reviews and unlock features.
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Button
                            onClick={() => setShowRegisterModal(true)}
                            className="bg-blue-600 text-white hover:bg-blue-700 gap-2"
                          >
                            Create Student Account
                          </Button>
                          <p className="text-xs text-gray-500">
                            Already registered? <button onClick={() => setIsLoginDialogOpen(true)} className="text-blue-600 hover:underline">Login here</button>
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {college.reviews && college.reviews.length > 0 ? (
                    <div className="space-y-6">
                      {college.reviews.map((review) => (
                        <Card key={review.id} className="overflow-hidden border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
                          <CardContent className="p-6">
                            {/* Header Section */}
                            <div className="flex items-start justify-between gap-4 mb-4">
                              <div className="flex items-start gap-4 flex-1">
                                {/* Avatar */}
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                                  <User className="w-6 h-6 text-white" />
                                </div>

                                {/* Student Info */}
                                <div className="flex-1">
                                  <div className="flex items-center gap-3 mb-1">
                                    <h4 className="text-gray-900">
                                      {(review.isAnonymous || review.is_anonymous) ? "Anonymous Student" : (review.studentName || review.user?.username)}
                                    </h4>
                                    {!(review.isAnonymous || review.is_anonymous) && (
                                      <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                                        Verified Student
                                      </Badge>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-3 text-sm text-gray-600">
                                    {review.course && (
                                      <span className="text-gray-700">{review.course}</span>
                                    )}
                                    <span>•</span>
                                    <span>{review.date}</span>
                                    {review.category && (
                                      <>
                                        <span>•</span>
                                        <Badge variant="secondary" className="text-[10px] uppercase tracking-wider bg-blue-50 text-blue-700">
                                          {review.category.replace('_', ' ')}
                                        </Badge>
                                      </>
                                    )}
                                  </div>

                                  {/* Star Rating */}
                                  <div className="flex gap-1 mt-2">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-4 h-4 ${i < review.rating
                                          ? "fill-yellow-400 text-yellow-400"
                                          : "fill-gray-300 text-gray-300"
                                          }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Like/Dislike Section */}
                              <div className="flex flex-col gap-2">
                                <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors group">
                                  <ThumbsUp className="w-4 h-4 text-gray-600 group-hover:text-green-600" />
                                  <span className="text-sm text-gray-700 group-hover:text-green-600">{review.likes}</span>
                                </button>
                                <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors group">
                                  <ThumbsDown className="w-4 h-4 text-gray-600 group-hover:text-red-600" />
                                  <span className="text-sm text-gray-700 group-hover:text-red-600">{review.dislikes}</span>
                                </button>
                              </div>
                            </div>

                            {/* Review Text */}
                            <div className="mb-4 pl-16">
                              <p className="text-gray-700 leading-relaxed">
                                {review.reviewText}
                              </p>
                              
                              {/* Review Images */}
                              {review.images && review.images.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-4">
                                  {review.images.map((img, idx) => (
                                    <div key={idx} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.open(img.image, '_blank')}>
                                      <img src={img.image} alt="Review" className="w-full h-full object-cover" />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Footer - Comments */}
                            <div className="pl-16">
                              <div className="pt-4 border-t">
                                <button
                                  onClick={() => toggleComments(review.id)}
                                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-colors"
                                >
                                  {expandedComments[review.id] ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <MessageCircle className="w-4 h-4" />
                                  )}
                                  <span className="text-sm">
                                    {expandedComments[review.id]
                                      ? 'Hide comments'
                                      : review.comments > 0
                                        ? `View ${review.comments} ${review.comments === 1 ? 'comment' : 'comments'}`
                                        : 'Add a comment'
                                    }
                                  </span>
                                </button>
                              </div>

                              {/* Comments List */}
                              {expandedComments[review.id] && mockComments[review.id] && (
                                <div className="mt-4 space-y-3 pl-4 border-l-2 border-gray-200">
                                  {mockComments[review.id].map((comment) => (
                                    <div
                                      key={comment.id}
                                      className={`p-4 rounded-lg ${comment.sentiment === 'positive'
                                        ? 'bg-green-50 border border-green-100'
                                        : comment.sentiment === 'negative'
                                          ? 'bg-red-50 border border-red-100'
                                          : 'bg-gray-50 border border-gray-100'
                                        }`}
                                    >
                                      <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                                          <User className="w-4 h-4 text-white" />
                                        </div>
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-1">
                                            <span className="text-gray-900 text-sm">
                                              {comment.userName}
                                            </span>
                                            <span className="text-xs text-gray-500">• {comment.date}</span>
                                          </div>
                                          <p className="text-gray-700 text-sm">{comment.text}</p>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Star className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500">No reviews yet</p>
                      <p className="text-gray-400 text-sm mt-2">Be the first to review this college</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gallery" className="mt-0">
              <Card>
                <CardContent className="p-8">
                  <div className="flex items-center gap-2 mb-6">
                    <ImageIcon className="w-6 h-6 text-blue-600" />
                    <h3 className="text-2xl text-blue-900">College Gallery</h3>
                  </div>

                  {/* Category Filter Buttons */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {GALLERY_CATEGORIES.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setGalleryFilter(cat.value)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${galleryFilter === cat.value
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Gallery Grid */}
                  {filteredGallery.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredGallery.map((item) => (
                        <div
                          key={item.id}
                          className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow cursor-pointer"
                          onClick={() => {
                            if (item.media_type !== 'video') {
                              openLightbox(item, filteredGallery, false);
                            }
                          }}
                        >
                          {item.media_type === 'video' ? (
                            <video
                              src={item.file_url || item.file}
                              className="w-full h-64 object-cover"
                              controls
                              preload="metadata"
                            />
                          ) : (
                            <img
                              src={item.file_url || item.file}
                              alt={GALLERY_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                              className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                              <p className="text-blue-200 text-sm">
                                {GALLERY_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                              </p>
                            </div>
                          </div>
                          <div className="absolute top-2 right-2">
                            <Badge className="bg-blue-600 text-white text-xs">
                              {GALLERY_CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : galleryData.length === 0 ? (
                    filteredStaticImages.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredStaticImages.map((image) => (
                          <div
                            key={image.id}
                            className="group relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow cursor-pointer"
                            onClick={() => openLightbox(image, filteredStaticImages, true)}
                          >
                            <ImageWithFallback
                              src={image.url}
                              alt={image.category}
                              className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="absolute bottom-0 left-0 right-0 p-4">
                                <p className="text-blue-200 text-sm">{image.category}</p>
                              </div>
                            </div>
                            <div className="absolute top-2 right-2">
                              <Badge className="bg-blue-600 text-white text-xs">
                                {image.category}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-500">
                        <ImageIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                        <p>No media found in this category.</p>
                      </div>
                    )
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <ImageIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>No media found in this category.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </div>
      </Tabs>

      {/* Photo Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close Button */}
          <button
            className="absolute top-4 right-4 z-50 text-white bg-white/20 hover:bg-white/40 rounded-full p-2 transition-colors"
            onClick={(e) => { e.stopPropagation(); setLightboxOpen(false); }}
          >
            <X className="w-7 h-7" />
          </button>

          {/* Counter */}
          {lightboxImages.length > 1 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/60 px-5 py-2 rounded-full font-medium tracking-wide">
              {lightboxIndex + 1} / {lightboxImages.length}
            </div>
          )}

          {/* Previous Button */}
          {lightboxImages.length > 1 && (
            <button
              className="absolute left-4 z-50 text-white bg-black/40 hover:bg-black/60 rounded-full p-3 transition-colors shadow-lg"
              onClick={(e) => { e.stopPropagation(); lightboxPrev(); }}
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          {/* Full-screen Image */}
          <img
            src={lightboxImages[lightboxIndex]}
            alt="Gallery photo"
            style={{ width: '95vw', height: '95vh', objectFit: 'contain' }}
            className="select-none"
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />

          {/* Next Button */}
          {lightboxImages.length > 1 && (
            <button
              className="absolute right-4 z-50 text-white bg-black/40 hover:bg-black/60 rounded-full p-3 transition-colors shadow-lg"
              onClick={(e) => { e.stopPropagation(); lightboxNext(); }}
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}
        </div>
      )}

      {/* Write Review Dialog */}
      <Dialog open={isWriteReviewOpen} onOpenChange={setIsWriteReviewOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Write a Review for {college.name}</DialogTitle>
            <DialogDescription>
              Share your honest experience to help prospective students make informed decisions
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {/* Rating */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                Overall Rating <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${star <= reviewRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-gray-200 text-gray-200"
                        }`}
                    />
                  </button>
                ))}
                <span className="ml-3 text-gray-600 self-center">
                  {reviewRating > 0 ? `${reviewRating}/5` : "Select rating"}
                </span>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                What are you reviewing? <span className="text-red-500">*</span>
              </label>
              <select 
                value={reviewCategory}
                onChange={(e) => setReviewCategory(e.target.value)}
                className="w-full p-2 border rounded-md bg-white text-sm"
              >
                <option value="infrastructure">Infrastructure</option>
                <option value="teaching">Teaching Staff</option>
                <option value="facilities">Facilities</option>
                <option value="placements">Placements</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Course */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                Course <span className="text-gray-400">(optional)</span>
              </label>
              <Input
                type="text"
                placeholder="e.g., B.Tech Computer Science"
                value={reviewCourse}
                onChange={(e) => setReviewCourse(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Review Text */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                Your Review <span className="text-red-500">*</span>
              </label>
              <Textarea
                placeholder="Share your experience about academics, campus life, facilities, placements, etc..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full min-h-[150px]"
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum 50 characters ({reviewText.length}/50)
              </p>
            </div>

            {/* Image Upload */}
            <div>
              <label className="text-sm text-gray-700 mb-2 block">
                Add Images <span className="text-gray-400">(optional)</span>
              </label>
              <div className="flex flex-col gap-4">
                <Input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    setReviewImages(prev => [...prev, ...files]);
                  }}
                  className="w-full text-sm cursor-pointer"
                />
                
                {reviewImages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {reviewImages.map((file, index) => (
                      <div key={index} className="relative group w-20 h-20 rounded-lg overflow-hidden border">
                        <img 
                          src={URL.createObjectURL(file)} 
                          alt="preview" 
                          className="w-full h-full object-cover" 
                        />
                        <button 
                          onClick={() => setReviewImages(prev => prev.filter((_, i) => i !== index))}
                          className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Anonymous Option */}
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymousReview}
                onChange={(e) => setIsAnonymousReview(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-blue-600"
              />
              <div>
                <label htmlFor="anonymous" className="text-sm text-gray-900 cursor-pointer">
                  Post anonymously
                </label>
                <p className="text-xs text-gray-500 mt-1">
                  Your identity will be hidden, but the review will still be marked as verified
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setIsWriteReviewOpen(false);
                  setReviewRating(0);
                  setReviewText("");
                  setReviewCourse("");
                  setReviewCategory("other");
                  setReviewImages([]);
                  setIsAnonymousReview(false);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (reviewRating > 0 && reviewText.length >= 50) {
                    try {
                        const formData = new FormData();
                        formData.append('college', college.id);
                        formData.append('rating', reviewRating);
                        formData.append('text', reviewText);
                        formData.append('category', reviewCategory);
                        formData.append('is_anonymous', isAnonymousReview);
                        
                        reviewImages.forEach(img => {
                          formData.append('images', img);
                        });

                        await reviewService.create(formData);
                        
                        // Refresh reviews by refetching college details
                        const updatedData = await collegeService.getDetail(college.id);
                        setCollege(prev => ({
                          ...prev,
                          reviews: updatedData.reviews ? updatedData.reviews.map(r => ({
                            id: r.id,
                            studentName: r.user.username,
                            isAnonymous: r.is_anonymous || false,
                            rating: r.rating,
                            date: new Date(r.created_at).toLocaleDateString(),
                            category: r.category,
                            images: r.images || [],
                            reviewText: r.text,
                            likes: 0,
                            dislikes: 0,
                            comments: r.comments ? r.comments.length : 0
                          })) : []
                        }));

                        alert("Thank you! Your review has been submitted successfully.");
                        setIsWriteReviewOpen(false);
                        setReviewRating(0);
                        setReviewText("");
                        setReviewCourse("");
                        setReviewCategory("other");
                        setReviewImages([]);
                        setIsAnonymousReview(false);
                    } catch (error) {
                      console.error("Error submitting review:", error);
                      alert(error.response?.data?.detail || "Failed to submit review. Try again later.");
                    }
                  } else {
                    alert("Please provide a rating and write at least 50 characters.");
                  }
                }}
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled={reviewRating === 0 || reviewText.length < 50}
              >
                Submit Review
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Student Register Modal */}
      <StudentRegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        collegeId={college.id}
        collegeName={college.name}
        onSuccess={(data) => {
          // data should contain user and token
          if (onLogin && data) {
            onLogin(data);
            localStorage.setItem('user', JSON.stringify(data));
            localStorage.setItem('token', data.token);
            // Alert success
            alert(`Thanks for registering as a student at ${college.name}! You can now write a review.`);
          }
        }}
      />

      {/* Login Dialog Integration */}
      <LoginDialog
        isOpen={isLoginDialogOpen}
        onClose={() => setIsLoginDialogOpen(false)}
        onLoginSuccess={(data) => {
          if (onLogin && data) {
             onLogin(data);
             setIsLoginDialogOpen(false);
          }
        }}
      />
    </div>
  );
}