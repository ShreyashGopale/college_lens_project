import { Star, ChevronRight, ChevronLeft } from "lucide-react";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import { collegeService } from "../services/api";
import { useEffect, useState } from "react";


export function TopColleges({ onCollegeClick }) {
    const [colleges, setColleges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchColleges = async () => {
            try {
                const data = await collegeService.getAll();
                // Transform API data to match component expected structure
                const transformed = data.map(c => {
                    const campusImages = Array.isArray(c.gallery_media) ? c.gallery_media.filter(img => {
                        if (!img) return false;
                        if (img.category === 'campus') return true;
                        if (typeof img.file === 'string' && (img.file.endsWith('.jpg') || img.file.endsWith('.png') || img.file.endsWith('.jpeg'))) return true;
                        if (typeof img.file_url === 'string' && (img.file_url.endsWith('.jpg') || img.file_url.endsWith('.png') || img.file_url.endsWith('.jpeg'))) return true;
                        return false;
                    }).map(img => img.file_url || img.file).filter(Boolean) : [];
                    
                    const topCourses = Array.isArray(c.courses) ? c.courses.slice(0, 3).map(course => course?.name).filter(Boolean) : [];

                    return {
                        id: c.id,
                        name: c.name, // Use simple name since we don't have shortname
                        fullName: c.name,
                        location: c.location, // We could append accreditation if we had it
                        logo: c.image, // Keep the logo
                        images: campusImages.length > 0 ? campusImages : ["https://images.unsplash.com/photo-1562774053-701939374585?w=800&q=80"], // Carousel images
                        topCourses: topCourses,
                        rating: `${c.average_rating || 0}/5`,
                        // Take the first course as representative or generic "Various Courses"
                        course: c.courses && c.courses.length > 0 ? c.courses[0].name : "Various Courses",
                        // Format fee
                        fees: c.courses && c.courses.length > 0 ? `₹${c.courses[0].fee}` : "Fees N/A",
                        reviewCount: c.review_count,
                        starRating: c.average_rating,
                        ranking: "Ranked Top 100", // Placeholder
                        placement: c.highest_package ? `${c.highest_package} LPA` : (c.average_package ? `${c.average_package} LPA (Avg)` : "N/A"),
                        cutoffStat: c.cutoffs && c.cutoffs.length > 0 ? (c.cutoffs.find(cu => cu.caste === 'General')?.score || c.cutoffs[0].score) : "N/A"
                    }
                });
                setColleges(transformed);
            } catch (error) {
                console.error("Failed to fetch colleges", error);
                // Optionally keep using mock data on error or show empty state
            } finally {
                setLoading(false);
            }
        };

        fetchColleges();
    }, []);

    if (loading) {
        return <div className="py-12 text-center">Loading top colleges...</div>;
    }

    return (
        <section className="bg-gray-50 py-12">
            <div className="container mx-auto px-6">
                <h2 className="text-3xl text-gray-900 mb-8">Top Universities/Colleges</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {colleges.map((college) => (
                        <div
                            key={college.id}
                            className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow cursor-pointer border"
                            onClick={() => onCollegeClick(college.id)}
                        >
                            {/* College Image Carousel */}
                            <div className="relative h-48 bg-gray-100">
                                {college.images.length > 1 ? (
                                    <Carousel className="w-full h-full">
                                        <CarouselContent>
                                            {college.images.map((img, idx) => (
                                                <CarouselItem key={idx}>
                                                    <div className="w-full h-48">
                                                        <ImageWithFallback
                                                            src={img}
                                                            alt={`${college.name} banner ${idx + 1}`}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                </CarouselItem>
                                            ))}
                                        </CarouselContent>
                                        <CarouselPrevious className="left-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <CarouselNext className="right-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </Carousel>
                                ) : (
                                    <ImageWithFallback
                                        src={college.images[0]}
                                        alt={college.name}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                                {/* College Logo - Left side in center */}
                                <div className="absolute top-1/2 left-4 -translate-y-1/2 w-12 h-12 bg-white rounded-full border-2 border-white shadow-md flex items-center justify-center overflow-hidden z-10">
                                    {college.logo ? (
                                        <img src={college.logo} alt="logo" className="w-full h-full object-contain p-1" />
                                    ) : (
                                        <span className="text-sm font-bold text-blue-900">{college.name ? college.name.substring(0, 2) : "UN"}</span>
                                    )}
                                </div>
                            </div>

                            {/* College Info */}
                            <div className="p-4">
                                <h3 className="text-lg font-bold text-gray-900 mb-1">{college.fullName}</h3>
                                <p className="text-gray-600 text-sm mb-3">{college.location}</p>

                                {/* Courses and Rating */}
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex flex-col gap-1.5 flex-1 pr-2">
                                        {college.topCourses && college.topCourses.length > 0 ? (
                                            <span className="text-sm text-gray-700 truncate w-full">
                                                {college.topCourses.join(" • ")}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-900 font-medium">{college.course}</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        <span className="text-gray-900 font-bold">{college.starRating}/5</span>
                                    </div>
                                </div>

                                {/* Fees and Reviews */}
                                <div className="flex items-center justify-between mb-4 mt-2">
                                    <span className="text-blue-600 font-medium">{college.fees}</span>
                                    <span className="text-gray-600 text-sm">{college.reviewCount} reviews</span>
                                </div>

                                {/* Placement & Cutoffs Highlights */}
                                <div className="flex items-center justify-between bg-blue-50/50 border border-blue-100 p-3 rounded-lg">
                                    <div>
                                        <span className="block text-xs text-gray-500 mb-1">Highest Package</span>
                                        <span className="text-sm font-bold text-gray-900">{college.placement}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-xs text-gray-500 mb-1">Top Cutoff</span>
                                        <span className="text-sm font-bold text-gray-900">{college.cutoffStat}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

