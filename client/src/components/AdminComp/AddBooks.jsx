import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { addBook } from "../../service/Auth Operations/BookOperations";
import {
  BookOpen,
  Upload,
  PlusCircle,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";

const AddBooks = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.user);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("author", data.author);
      formData.append("description", data.description || "");
      formData.append("isbn", data.isbn);
      formData.append("genre", data.genre);
      formData.append("copies", data.copies);
      if (data.bookImage && data.bookImage[0]) {
        formData.append("bookImage", data.bookImage[0]);
      }

      const response = await addBook(formData, token);
      if (response?.success || response?.data) {
        reset();
        navigate("/admin/books");
      }
    } catch (err) {
      console.error("Failed to add book:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Title Bar */}
      <div className="flex items-center justify-between bg-[#FFFDF9] border border-[#EFE9DC] p-5 rounded-2xl shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C9A227] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Catalog Registration
          </div>
          <h2 className="font-serif font-black text-2xl text-[#172033]">
            Register New Volume Record
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Add a new book title to the library catalog with physical copy allocation and cover art.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/books")}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5DEC9] text-xs font-bold text-[#172033] hover:bg-[#F8F5EE] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Inventory
        </button>
      </div>

      {/* Two Column Form Container */}
      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left Column: Book Cover Upload Area (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#172033]">
            Book Cover Image
          </label>

          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-[#F4EFE6] border-2 border-dashed border-[#C5D3E7] hover:border-[#C9A227] relative group flex flex-col items-center justify-center p-4 text-center transition-all">
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Cover Preview"
                className="w-full h-full object-cover rounded-xl shadow-sm"
              />
            ) : (
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-full bg-[#FAF7F0] border border-[#E5DEC9] flex items-center justify-center mx-auto text-[#64748B] group-hover:text-[#C9A227] transition-colors shadow-inner">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#172033]">Choose cover image</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">JPG, PNG, or WebP</p>
                </div>
              </div>
            )}

            <label className="absolute inset-0 bg-[#172033]/80 text-[#FFFDF9] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-xs font-bold gap-2 p-4">
              <Upload className="w-6 h-6 text-[#C9A227]" />
              {imagePreview ? "Click to change cover" : "Click to select file"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                {...register("bookImage")}
                onChange={handleImageChange}
              />
            </label>
          </div>

          <p className="text-[11px] text-[#64748B] text-center italic">
            Recommended aspect ratio 3:4. A default aesthetic cover is assigned if no image is uploaded.
          </p>
        </div>

        {/* Right Column: Metadata Fields (8 Cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
              Book Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. The Great Gatsby"
              {...register("title", { required: true })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                Author *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. F. Scott Fitzgerald"
                {...register("author", { required: true })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                Genre / Category *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Classic Literature"
                {...register("genre", { required: true })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                ISBN Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 978-0743273565"
                {...register("isbn", { required: true })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                Total Physical Copies *
              </label>
              <input
                type="number"
                min="1"
                required
                placeholder="e.g. 5"
                {...register("copies", { required: true, min: 1 })}
                className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
              Synopsis / Summary
            </label>
            <textarea
              rows="4"
              placeholder="Enter a brief synopsis or bibliographic summary of the volume..."
              {...register("description")}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
            />
          </div>

          {/* Submit Actions */}
          <div className="pt-4 border-t border-[#EFE9DC] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="px-5 py-2.5 rounded-xl border border-[#E5DEC9] text-xs font-bold text-[#1E293B] hover:bg-[#F8F5EE] transition-colors"
            >
              Reset Form
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold shadow-vintage transition-all disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4 text-[#C9A227]" />
              {isSubmitting ? "Registering Volume..." : "Publish Book to Catalog"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddBooks;
