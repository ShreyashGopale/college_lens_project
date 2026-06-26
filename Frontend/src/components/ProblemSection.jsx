import { useState, useEffect } from "react";
import { problemService } from "../services/api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { AlertTriangle, Plus, ArrowLeft, CheckCircle, Clock, X, Upload, Image, Video, Eye, Pencil } from "lucide-react";

const PROBLEM_TYPES = [
    { value: 'technical', label: 'Technical' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'harassment', label: 'Harassment' },
    { value: 'ragging', label: 'Ragging' },
    { value: 'others', label: 'Others' },
];

const TYPE_COLORS = {
    technical: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-800' },
    maintenance: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', badge: 'bg-orange-100 text-orange-800' },
    harassment: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', badge: 'bg-red-100 text-red-800' },
    ragging: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', badge: 'bg-purple-100 text-purple-800' },
    others: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', badge: 'bg-gray-100 text-gray-800' },
};

export function ProblemSection({ user, onBack }) {
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showReportForm, setShowReportForm] = useState(false);
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        problem_type: 'technical',
        description: '',
        is_anonymous: false,
    });
    const [attachments, setAttachments] = useState([]);
    const [attachmentError, setAttachmentError] = useState('');

    useEffect(() => {
        fetchProblems();
    }, []);

    const fetchProblems = async () => {
        try {
            setLoading(true);
            const data = await problemService.getAll();
            setProblems(data);
        } catch (error) {
            console.error("Failed to fetch problems", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        setAttachmentError('');
        
        const images = files.filter(f => f.type.startsWith('image/'));
        const videos = files.filter(f => f.type.startsWith('video/'));
        
        if (images.length > 0 && videos.length > 0) {
            setAttachmentError('You can upload either photos OR a video, not both.');
            e.target.value = '';
            return;
        }
        
        const existingImages = attachments.filter(f => f.type.startsWith('image/'));
        const existingVideos = attachments.filter(f => f.type.startsWith('video/'));
        
        if (videos.length > 0 || existingVideos.length > 0) {
            if (images.length > 0 || existingImages.length > 0) {
                setAttachmentError('You can upload either photos OR a video, not both.');
                e.target.value = '';
                return;
            }
            if (videos.length + existingVideos.length > 1) {
                setAttachmentError('Maximum 1 video allowed.');
                e.target.value = '';
                return;
            }
        }
        
        if (images.length + existingImages.length > 3) {
            setAttachmentError('Maximum 3 photos allowed.');
            e.target.value = '';
            return;
        }
        
        setAttachments(prev => [...prev, ...files]);
        e.target.value = '';
    };

    const removeAttachment = (index) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
        setAttachmentError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.description.trim()) {
            alert("Please describe the problem.");
            return;
        }
        
        try {
            setSubmitting(true);
            const submitData = new FormData();
            submitData.append('problem_type', formData.problem_type);
            submitData.append('description', formData.description);
            submitData.append('is_anonymous', formData.is_anonymous);
            
            attachments.forEach(file => {
                submitData.append('attachments', file);
            });

            await problemService.create(submitData);
            alert("Problem reported successfully!");
            setShowReportForm(false);
            setFormData({ problem_type: 'technical', description: '', is_anonymous: false });
            setAttachments([]);
            fetchProblems();
        } catch (error) {
            console.error("Failed to report problem", error);
            const errData = error.response?.data;
            if (errData?.attachments) {
                alert(errData.attachments);
            } else {
                alert("Failed to report problem. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const getMediaUrl = (media) => {
        return media.file_url || media.file;
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-screen">Loading problems...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b shadow-sm sticky top-0 z-30">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={onBack} className="text-gray-500 hover:text-gray-900 border" title="Go Back">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-6 h-6 text-yellow-500" />
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">Problem Section</h1>
                                <p className="text-sm text-gray-500">Report and track campus issues</p>
                            </div>
                        </div>
                    </div>
                    <span className="text-sm text-gray-600">Welcome, {user?.username}</span>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                {/* Stats bar */}
                <div className="flex flex-wrap items-center justify-between mb-8">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg shadow-sm">
                            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                            <span className="text-sm font-medium text-gray-700">Pending: {problems.filter(p => p.status === 'pending').length}</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg shadow-sm">
                            <div className="w-3 h-3 rounded-full bg-green-400"></div>
                            <span className="text-sm font-medium text-gray-700">Resolved: {problems.filter(p => p.status === 'resolved').length}</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg shadow-sm">
                            <span className="text-sm font-medium text-gray-700">Total: {problems.length}</span>
                        </div>
                    </div>
                    <Button
                        onClick={() => setShowReportForm(true)}
                        className="bg-yellow-400 hover:bg-yellow-500 text-black font-semibold gap-2"
                    >
                        <Pencil className="w-4 h-4" />
                        Report a Problem
                    </Button>
                </div>

                {/* Problems List */}
                {problems.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-xl border shadow-sm">
                        <AlertTriangle className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-semibold text-gray-600 mb-2">No Problems Reported Yet</h3>
                        <p className="text-gray-400">Be the first to report a campus issue.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {problems.map(problem => {
                            const colors = TYPE_COLORS[problem.problem_type] || TYPE_COLORS.others;
                            return (
                                <div
                                    key={problem.id}
                                    className={`bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden`}
                                    onClick={() => setSelectedProblem(problem)}
                                >
                                    {/* Card top accent */}
                                    <div className={`h-1.5 ${problem.status === 'resolved' ? 'bg-green-500' : 'bg-yellow-400'}`} />
                                    <div className="p-5">
                                        <div className="flex items-start justify-between mb-3">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${colors.badge}`}>
                                                {PROBLEM_TYPES.find(t => t.value === problem.problem_type)?.label || problem.problem_type}
                                            </span>
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${problem.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {problem.status === 'resolved' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                                {problem.status === 'resolved' ? 'Action Taken' : 'Pending'}
                                            </span>
                                        </div>
                                        <h4 className="text-sm font-semibold text-gray-900 mb-1">{problem.student_name}</h4>
                                        <p className="text-sm text-gray-600 line-clamp-3 mb-3">{problem.description}</p>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-gray-400">{new Date(problem.created_at).toLocaleDateString()}</span>
                                            {problem.media && problem.media.filter(m => !m.is_resolution).length > 0 && (
                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                    <Image className="w-3 h-3" /> {problem.media.filter(m => !m.is_resolution).length} attachment(s)
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>


            {/* Report Problem Dialog */}
            <Dialog open={showReportForm} onOpenChange={setShowReportForm}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                            Report a Problem
                        </DialogTitle>
                        <DialogDescription>
                            Describe the issue you're facing on campus. Your report will be sent to the college administration.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                        {/* Problem Type */}
                        <div>
                            <Label className="text-sm font-medium">Problem Type</Label>
                            <select
                                required
                                className="flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 mt-1"
                                value={formData.problem_type}
                                onChange={(e) => setFormData({ ...formData, problem_type: e.target.value })}
                            >
                                {PROBLEM_TYPES.map(type => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Description */}
                        <div>
                            <Label className="text-sm font-medium">Describe the Problem</Label>
                            <Textarea
                                required
                                className="min-h-[120px] mt-1"
                                placeholder="Explain the issue in detail..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>

                        {/* File Attachments */}
                        <div>
                            <Label className="text-sm font-medium">Attachments (Optional)</Label>
                            <p className="text-xs text-gray-500 mb-2">Upload up to 3 photos OR 1 video</p>
                            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-gray-300 transition-colors">
                                <label className="cursor-pointer flex flex-col items-center gap-2">
                                    <Upload className="w-6 h-6 text-gray-400" />
                                    <span className="text-sm text-gray-500">Click to upload files</span>
                                    <input
                                        type="file"
                                        accept="image/*,video/*"
                                        multiple
                                        className="hidden"
                                        onChange={handleFileSelect}
                                    />
                                </label>
                            </div>
                            {attachmentError && (
                                <p className="text-xs text-red-500 mt-1">{attachmentError}</p>
                            )}
                            {attachments.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {attachments.map((file, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 bg-gray-100 rounded-md px-2.5 py-1.5 text-xs text-gray-700">
                                            {file.type.startsWith('image/') ? <Image className="w-3.5 h-3.5 text-blue-500" /> : <Video className="w-3.5 h-3.5 text-purple-500" />}
                                            <span className="max-w-[120px] truncate">{file.name}</span>
                                            <button type="button" onClick={() => removeAttachment(idx)} className="ml-1 text-gray-400 hover:text-red-500">
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Anonymous Checkbox */}
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg border">
                            <input
                                type="checkbox"
                                id="anonymous"
                                checked={formData.is_anonymous}
                                onChange={(e) => setFormData({ ...formData, is_anonymous: e.target.checked })}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor="anonymous" className="text-sm text-gray-700 cursor-pointer select-none">
                                <span className="font-medium">Keep me anonymous</span>
                                <br />
                                <span className="text-xs text-gray-400">Your identity will be hidden from the problem listing</span>
                            </label>
                        </div>

                        <Button type="submit" className="w-full" disabled={submitting}>
                            {submitting ? "Submitting..." : "Submit Report"}
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Problem Detail Dialog */}
            <Dialog open={!!selectedProblem} onOpenChange={() => setSelectedProblem(null)}>
                <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
                    {selectedProblem && (() => {
                        const colors = TYPE_COLORS[selectedProblem.problem_type] || TYPE_COLORS.others;
                        const complaintMedia = (selectedProblem.media || []).filter(m => !m.is_resolution);
                        const resolutionMedia = (selectedProblem.media || []).filter(m => m.is_resolution);
                        return (
                            <>
                                <DialogHeader>
                                    <DialogTitle className="text-lg font-bold text-gray-900">Problem Details</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-5 mt-2">
                                    {/* Status and type badges */}
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors.badge}`}>
                                            {PROBLEM_TYPES.find(t => t.value === selectedProblem.problem_type)?.label}
                                        </span>
                                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 ${selectedProblem.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {selectedProblem.status === 'resolved' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                            {selectedProblem.status === 'resolved' ? 'Action Taken' : 'Pending'}
                                        </span>
                                    </div>

                                    {/* Reporter info */}
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Reported by</p>
                                        <p className="text-sm font-semibold text-gray-900">{selectedProblem.student_name}</p>
                                        <p className="text-xs text-gray-400">{new Date(selectedProblem.created_at).toLocaleString()}</p>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <p className="text-xs text-gray-400 mb-1">Description</p>
                                        <p className="text-sm text-gray-700 whitespace-pre-line bg-gray-50 p-3 rounded-lg border">{selectedProblem.description}</p>
                                    </div>

                                    {/* Complaint Media */}
                                    {complaintMedia.length > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-400 mb-2">Attached Evidence</p>
                                            <div className="grid grid-cols-3 gap-2">
                                                {complaintMedia.map(media => (
                                                    <div key={media.id} className="rounded-lg overflow-hidden border bg-gray-100 aspect-square">
                                                        {media.file_type === 'image' ? (
                                                            <img src={getMediaUrl(media)} alt="Evidence" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <video src={getMediaUrl(media)} controls className="w-full h-full object-cover" />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Resolution Section */}
                                    {selectedProblem.status === 'resolved' && (
                                        <div className="bg-green-50 p-4 rounded-xl border border-green-200">
                                            <h4 className="text-sm font-semibold text-green-800 flex items-center gap-2 mb-2">
                                                <CheckCircle className="w-4 h-4" /> Action Taken by Administration
                                            </h4>
                                            <p className="text-sm text-green-700 whitespace-pre-line mb-2">{selectedProblem.action_description}</p>
                                            {selectedProblem.resolved_at && (
                                                <p className="text-xs text-green-500">Resolved on: {new Date(selectedProblem.resolved_at).toLocaleString()}</p>
                                            )}
                                            {resolutionMedia.length > 0 && (
                                                <div className="mt-3">
                                                    <p className="text-xs text-green-600 mb-2">Resolution Evidence</p>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {resolutionMedia.map(media => (
                                                            <div key={media.id} className="rounded-lg overflow-hidden border border-green-200 aspect-square">
                                                                {media.file_type === 'image' ? (
                                                                    <img src={getMediaUrl(media)} alt="Resolution" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <video src={getMediaUrl(media)} controls className="w-full h-full object-cover" />
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </div>
    );
}
