import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { editBook } from "../../service/Auth Operations/BookOperations";
import { X, BookOpen, Upload, AlertCircle, Save } from "lucide-react";
import toast from "react-hot-toast";

const EditBookModal = ({ isOpen, onClose, book, onBookUpdated }) => {
  const { token } = useSelector((state) => state.user);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (book) {
      setValue("title", book.title);
      setValue("author", book.author);
      setValue("genre", book.genre || "");
      setValue("isbn", book.isbn || "");
      setValue("copies", book.copies);
      setValue("description", book.description || "");
      setImagePreview(book.bookImage);
    }
  }, [book, setValue]);

  if (!isOpen || !book) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    const numCopies = parseInt(data.copies, 10);
    if (numCopies < (book.issued || 0)) {
      toast.error(
        `Total copies cannot be less than currently borrowed copies (${book.issued})`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("author", data.author);
      formData.append("genre", data.genre);
      formData.append("isbn", data.isbn);
      formData.append("copies", data.copies);
      formData.append("description", data.description);
      if (data.bookImage && data.bookImage[0]) {
        formData.append("bookImage", data.bookImage[0]);
      }

      const res = await editBook(book._id, formData, token);
      if (res?.success) {
        onBookUpdated(res.data);
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#172033]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150">
      <div
        className="relative bg-[#FFFDF9] border border-[#E5DEC9] rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFE9DC] bg-[#FAF7F0]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#C9A227]" />
            <h3 className="font-serif font-bold text-lg text-[#172033]">
              Edit Volume Record: {book.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#EFE9DC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Left Col: Cover Preview & Upload */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Cover Art
              </label>
              <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#F4EFE6] border-2 border-dashed border-[#C5D3E7] relative group flex items-center justify-center">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4">
                    <Upload className="w-8 h-8 text-[#64748B] mx-auto mb-1" />
                    <span className="text-xs text-[#64748B]">Upload Cover</span>
                  </div>
                )}
                <label className="absolute inset-0 bg-[#172033]/70 text-[#FFFDF9] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity text-xs font-bold gap-1">
                  <Upload className="w-5 h-5 text-[#C9A227]" />
                  Change Cover
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    {...register("bookImage")}
                    onChange={handleImageChange}
                  />
                </label>
              </div>
              <div className="text-[11px] text-[#64748B] text-center">
                Currently Borrowed: <strong className="text-[#6E2638]">{book.issued || 0}</strong>
              </div>
            </div>

            {/* Right Col: Fields */}
            <div className="sm:col-span-2 space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                  Book Title *
                </label>
                <input
                  type="text"
                  required
                  {...register("title", { required: true })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                    Author *
                  </label>
                  <input
                    type="text"
                    required
                    {...register("author", { required: true })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                    Genre *
                  </label>
                  <input
                    type="text"
                    required
                    {...register("genre", { required: true })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                    ISBN *
                  </label>
                  <input
                    type="text"
                    required
                    {...register("isbn", { required: true })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                    Total Copies *
                  </label>
                  <input
                    type="number"
                    min={book.issued || 1}
                    required
                    {...register("copies", { required: true, min: book.issued || 1 })}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-1">
                  Synopsis / Description
                </label>
                <textarea
                  rows="3"
                  {...register("description")}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
                />
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-[#EFE9DC] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#E5DEC9] text-sm font-semibold text-[#1E293B] hover:bg-[#F8F5EE]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4 text-[#C9A227]" />
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditBookModal;
