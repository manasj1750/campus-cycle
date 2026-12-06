import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useSearchParams, useNavigate, useLocation } from "react-router-dom";
import {
  Package,
  CheckCircle2,
  Clock,
  Heart,
  MessageSquare,
  Tag,
  Star,
  Settings,
  PlusCircle,
  AlertCircle,
  Check,
  X,
  ExternalLink,
  Trash2,
  Edit,
  Eye,
  Shield,
  ArrowRight,
  LogOut,
  Camera
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import RatingStars from "../components/RatingStars";
import EmptyState from "../components/EmptyState";
import ProfilePhotoUploader from "../components/ProfilePhotoUploader";
import { formatProductImage, handleImageError } from "../utils/imageUtils";
import { COLLEGE_DEPARTMENTS, STAFF_DEPARTMENTS, STAFF_DESIGNATIONS } from "./AuthPages";

export default function UserDashboard() {
  const { user, isStaff, updateProfile, refreshMe, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isSettingsPath = location.pathname.endsWith("/settings");
  const activeTab = searchParams.get("tab") || (isSettingsPath ? "settings" : "listings");

  const [summary, setSummary] = useState(null);
  const [myListings, setMyListings] = useState([]);
  const [listingFilter, setListingFilter] = useState("ALL");
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    college: user?.college || "",
    department: user?.department || "",
    year: user?.year || "",
    location: user?.location || ""
  });
  const [settingsSuccess, setSettingsSuccess] = useState("");
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);

  // Delete account state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Counter offer modal state
  const [counterModal, setCounterModal] = useState({ open: false, offerId: null, amount: "" });

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [sumRes, listRes, offRes] = await Promise.allSettled([
        api.get("/users/dashboard/summary"),
        api.get(`/users/my-listings?status=${listingFilter}`),
        api.get("/offers")
      ]);

      if (sumRes.status === "fulfilled" && sumRes.value?.data?.success) {
        setSummary(sumRes.value.data.summary);
      }
      if (listRes.status === "fulfilled" && listRes.value?.data?.success) {
        setMyListings(listRes.value.data.listings || []);
      }
      if (offRes.status === "fulfilled" && offRes.value?.data?.success) {
        setOffers(offRes.value.data.offers || []);
      }
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [listingFilter]);

  useEffect(() => {
    if (user) {
      setSettingsForm({
        name: user.name || "",
        bio: user.bio || "",
        college: user.college || "",
        department: user.department || "",
        year: user.year || "",
        location: user.location || ""
      });
    }
  }, [user]);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  // Status Change handler
  const handleStatusChange = async (productId, newStatus) => {
    try {
      await api.patch(`/products/${productId}/status`, { status: newStatus });
      fetchDashboard();
      refreshMe();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  // Delete Listing handler
  const handleDeleteListing = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this listing?")) return;
    try {
      await api.delete(`/products/${productId}`);
      setMyListings((prev) => prev.filter((p) => p._id !== productId));
      fetchDashboard();
      refreshMe();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete listing");
    }
  };

  // Offer action handler
  const handleOfferAction = async (offerId, status, counterAmount = null) => {
    try {
      await api.patch(`/offers/${offerId}`, { status, counterAmount });
      fetchDashboard();
      setCounterModal({ open: false, offerId: null, amount: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Action failed");
    }
  };

  // Settings submit
  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    try {
      setSettingsSubmitting(true);
      await updateProfile(settingsForm);
      setSettingsSuccess("Profile updated successfully!");
      setTimeout(() => setSettingsSuccess(""), 3000);
    } catch (err) {
      alert("Failed to update profile.");
    } finally {
      setSettingsSubmitting(false);
    }
  };

  // Delete own account handler
  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim() !== "DELETE") return;
    try {
      setDeletingAccount(true);
      setDeleteError("");
      const res = await api.delete("/users/me");
      if (res.data.success) {
        setShowDeleteModal(false);
        await logout();
        navigate("/login", { state: { info: "Your CampusCycle account and all listings have been permanently deleted." } });
      }
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Failed to delete account. Please try again.");
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full max-w-full overflow-x-hidden">
      
      {/* Administrator Elevated Privileges Banner */}
      {user?.role === "ADMIN" && (
        <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-md border border-purple-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300 flex-shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-purple-300">
                  Platform Administrator Privileges
                </span>
                <span className="bg-purple-500/30 text-purple-200 text-[10px] px-2 py-0.5 rounded-full font-bold border border-purple-400/30">
                  Full Site Access
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                You have special administrative access to review listings, monitor campus activity, manage student accounts, and view analytics.
              </p>
            </div>
          </div>
          <Link
            to="/admin"
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center gap-2 whitespace-nowrap flex-shrink-0"
          >
            <Shield className="w-4 h-4" />
            <span>Open Admin Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full max-w-full overflow-hidden">
        <div className="flex items-center gap-4">
          <div
            onClick={() => handleTabChange("settings")}
            className="relative group cursor-pointer flex-shrink-0"
            title="Click to change profile picture"
          >
            {user?.profilePhoto ? (
              <img
                src={user.profilePhoto}
                alt={user.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/20 group-hover:opacity-90 transition-opacity"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-2xl font-black flex items-center justify-center group-hover:bg-emerald-200 dark:group-hover:bg-emerald-900/60 transition-colors">
                {user?.name?.charAt(0) || "U"}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/30 group-hover:scale-110 transition-transform">
              <Camera className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{user?.name}</h1>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                user?.role === "ADMIN"
                  ? "text-purple-800 dark:text-purple-300 bg-purple-100 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800"
                  : isStaff
                    ? "text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/60"
                    : "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60"
              }`}>
                {user?.role === "ADMIN" ? "Platform Administrator" : isStaff ? "Verified Staff" : "Verified Student"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {user?.department} • {user?.year} • {user?.college}
            </p>
          </div>
        </div>

        <Link
          to="/sell"
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-2xl shadow-sm flex items-center gap-2 transition active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Listing</span>
        </Link>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Active Listings</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {summary?.activeListings || 0}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Available to campus buyers</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Items Sold</span>
            <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {summary?.soldItems || 0}
          </div>
          <span className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">Given a second life</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Offers Received</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
              <Tag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {summary?.offersReceived || 0}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Pending buyer bids</span>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Saved Wishlist</span>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {summary?.wishlistCount || 0}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">Items watched</span>
        </div>

      </div>

      {/* Main Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 sm:gap-6 overflow-x-auto text-sm font-bold w-full max-w-full min-w-0 no-scrollbar">
        <button
          onClick={() => handleTabChange("listings")}
          className={`pb-3.5 border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === "listings"
              ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Package className="w-4 h-4" />
          <span>My Listings ({myListings.length})</span>
        </button>

        <button
          onClick={() => handleTabChange("offers")}
          className={`pb-3.5 border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === "offers"
              ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Offers ({offers.length})</span>
        </button>

        <button
          onClick={() => handleTabChange("settings")}
          className={`pb-3.5 border-b-2 transition-colors whitespace-nowrap flex items-center gap-2 ${
            activeTab === "settings"
              ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* TAB 1: MY LISTINGS */}
      {activeTab === "listings" && (
        <div className="space-y-6">
          
          {/* Status Subfilters */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 w-full max-w-full min-w-0 no-scrollbar">
            {["ALL", "ACTIVE", "PENDING_REVIEW", "SOLD", "REJECTED"].map((f) => (
              <button
                key={f}
                onClick={() => setListingFilter(f)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  listingFilter === f
                    ? "bg-slate-900 dark:bg-emerald-600 text-white shadow-xs"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                }`}
              >
                {f.replace("_", " ")}
              </button>
            ))}
          </div>

          {myListings.length === 0 ? (
            <EmptyState
              title="No listings in this category"
              message="You haven't posted any items matching this filter yet."
              actionText="Post an Item to Sell"
              actionLink="/sell"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myListings.map((p) => (
                <div
                  key={p._id}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs flex flex-col group transition-all"
                >
                  <div className="relative aspect-[16/9] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <Link to={`/products/${p._id}`} className="block w-full h-full cursor-pointer">
                      <img
                        src={formatProductImage(p.primaryImage || p.images?.[0], p.category)}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => handleImageError(e, p.category)}
                      />
                    </Link>
                    <span
                      className={`absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider pointer-events-none ${
                        p.status === "AVAILABLE" || p.status === "APPROVED"
                          ? "bg-emerald-600 text-white"
                          : p.status === "PENDING_REVIEW"
                          ? "bg-amber-500 text-white"
                          : p.status === "SOLD"
                          ? "bg-slate-900 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                    >
                      {p.status.replace("_", " ")}
                    </span>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <Link to={`/products/${p._id}`} className="block">
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                        {p.title}
                      </h3>
                    </Link>
                    <Link to={`/products/${p._id}`} className="block mt-1">
                      <div className="text-lg font-black text-slate-900 dark:text-white">
                        ₹{p.price.toLocaleString("en-IN")}
                      </div>
                    </Link>

                    {p.status === "REJECTED" && p.rejectionReason && (
                      <div className="mt-2 p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs rounded-xl border border-rose-200 dark:border-rose-800">
                        Reason: {p.rejectionReason}
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          to={`/products/${p._id}`}
                          className="px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-xl flex items-center gap-1.5 transition-all"
                          title="View Public Page"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>

                        <Link
                          to={`/edit-product/${p._id}`}
                          className="px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-xl flex items-center gap-1.5 transition-all"
                          title="Edit Listing Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </Link>
                      </div>

                      {p.status !== "SOLD" && (
                        <button
                          onClick={() => handleStatusChange(p._id, "SOLD")}
                          className="px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-xl"
                        >
                          Mark Sold
                        </button>
                      )}

                      {p.status === "SOLD" && (
                        <button
                          onClick={() => handleStatusChange(p._id, "AVAILABLE")}
                          className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl"
                        >
                          Relist Item
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteListing(p._id)}
                        className="p-2 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl ml-auto"
                        title="Delete Listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OFFERS */}
      {activeTab === "offers" && (
        <div className="space-y-4">
          {offers.length === 0 ? (
            <EmptyState
              title="No offers yet"
              message="When buyers make offers on your listings or you bid on others, they will appear here."
              actionText="Browse Marketplace"
              actionLink="/products"
            />
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
              {offers.map((off) => {
                const isSeller = String(off.seller?._id || off.seller) === String(user?._id);

                return (
                  <div key={off._id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={off.product?.primaryImage || "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=300&q=80"}
                        alt={off.product?.title}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          {isSeller ? "Offer from Buyer:" : "Your Offer to Seller:"}
                        </span>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{off.product?.title}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-base font-black text-emerald-700 dark:text-emerald-400">
                            Offer: ₹{off.amount?.toLocaleString("en-IN")}
                          </span>
                          <span className="text-xs text-slate-400 line-through">
                            List: ₹{off.product?.price?.toLocaleString("en-IN")}
                          </span>
                        </div>
                        {off.message && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic mt-0.5">"{off.message}"</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                          off.status === "Accepted"
                            ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                            : off.status === "Rejected"
                            ? "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50"
                            : off.status === "Countered"
                            ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {off.status}
                      </span>

                      {/* Seller Action Controls */}
                      {isSeller && off.status === "Pending" && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleOfferAction(off._id, "Accepted")}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-95"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => setCounterModal({ open: true, offerId: off._id, amount: off.amount })}
                            className="px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-xl text-xs font-bold transition active:scale-95"
                          >
                            Counter
                          </button>
                          <button
                            onClick={() => handleOfferAction(off._id, "Rejected")}
                            className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition active:scale-95"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SETTINGS */}
      {activeTab === "settings" && (
        <div className="max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Profile & Campus Settings</h3>

          {/* Profile Photo Uploader Section */}
          <div className="pb-6 border-b border-slate-100 dark:border-slate-800">
            <ProfilePhotoUploader
              currentPhoto={user?.profilePhoto}
              userName={user?.name}
              autoSave={true}
            />
          </div>

          {settingsSuccess && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-bold rounded-xl mb-4">
              ✓ {settingsSuccess}
            </div>
          )}

          <form onSubmit={handleSettingsSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Name
              </label>
              <input
                type="text"
                value={settingsForm.name}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                {isStaff ? "Department / Wing" : "Department / Course"}
              </label>
              <select
                value={settingsForm.department}
                onChange={(e) => setSettingsForm({ ...settingsForm, department: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm font-medium"
              >
                {settingsForm.department && !(isStaff ? STAFF_DEPARTMENTS : COLLEGE_DEPARTMENTS).some((d) => d.value === settingsForm.department) && (
                  <option value={settingsForm.department}>{settingsForm.department}</option>
                )}
                {(isStaff ? STAFF_DEPARTMENTS : COLLEGE_DEPARTMENTS).map((dept) => (
                  <option key={dept.value} value={dept.value}>
                    {dept.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                {isStaff ? "Designation / Role" : "Current Year"}
              </label>
              <select
                value={settingsForm.year}
                onChange={(e) => setSettingsForm({ ...settingsForm, year: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm font-medium"
              >
                {isStaff ? (
                  <>
                    {settingsForm.year && !STAFF_DESIGNATIONS.some((d) => `Staff • ${d.value}` === settingsForm.year) && (
                      <option value={settingsForm.year}>{settingsForm.year}</option>
                    )}
                    {STAFF_DESIGNATIONS.map((desig) => (
                      <option key={desig.value} value={`Staff • ${desig.value}`}>
                        {desig.label}
                      </option>
                    ))}
                  </>
                ) : (
                  <>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Bio
              </label>
              <textarea
                rows="3"
                value={settingsForm.bio}
                onChange={(e) => setSettingsForm({ ...settingsForm, bio: e.target.value })}
                placeholder="Share a short intro with your peers..."
                className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-xl text-sm"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={settingsSubmitting}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm"
            >
              {settingsSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </form>

          {/* Account Actions: Sign Out & Delete Account */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h4 className="text-sm font-black text-slate-900 dark:text-white">Account Session & Security</h4>

            {/* Sign Out Option */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <LogOut className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                  <span>Sign Out</span>
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Log out of CampusCycle safely on this browser.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate("/login");
                }}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all active:scale-95 flex-shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Delete Account Option right below Sign Out */}
            {user?.role !== "ADMIN" && (
              <div className="bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
                  <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                  <h4 className="text-sm font-black tracking-tight">Danger Zone • Delete Account</h4>
                </div>
                <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                  Permanently delete your CampusCycle account, student profile, all your active and past product listings, and saved wishlist items. <strong>This action cannot be undone.</strong>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmText("");
                    setDeleteError("");
                    setShowDeleteModal(true);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 active:scale-95"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete My Account</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Counter Offer Modal */}
      {counterModal.open && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-xl space-y-4 border border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Make a Counter Offer</h3>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Counter Amount (₹)
              </label>
              <input
                type="number"
                value={counterModal.amount}
                onChange={(e) => setCounterModal({ ...counterModal, amount: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl font-bold text-base text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCounterModal({ open: false, offerId: null, amount: "" })}
                className="px-3.5 py-2 border rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleOfferAction(counterModal.offerId, "Countered", counterModal.amount)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
              >
                Send Counter
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Delete Account Safety Confirmation Modal */}
      {showDeleteModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4 border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-black text-slate-900 dark:text-white text-lg">
                Permanently Delete Account?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Are you sure you want to delete your CampusCycle account?
              </p>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-3.5 text-xs text-rose-800 dark:text-rose-300 space-y-1.5">
              <p className="font-bold">What will happen:</p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-700 dark:text-rose-400">
                <li>Your student profile and reviews will be erased.</li>
                <li>All your active and sold product listings will be deleted.</li>
                <li>Your active offers and saved wishlist items will be removed.</li>
              </ul>
            </div>

            {deleteError && (
              <div className="p-3 bg-rose-100 border border-rose-300 text-rose-800 rounded-xl text-xs font-semibold">
                {deleteError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Type <span className="font-mono text-rose-600 bg-rose-50 dark:bg-rose-950/50 px-1.5 py-0.5 rounded border border-rose-200 dark:border-rose-800 font-bold">DELETE</span> to confirm:
              </label>
              <input
                type="text"
                autoFocus
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-rose-500 focus:bg-white dark:focus:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText("");
                  setDeleteError("");
                }}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount || deleteConfirmText.trim() !== "DELETE"}
                onClick={handleDeleteAccount}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-600/30 flex items-center gap-1.5 active:scale-95"
              >
                {deletingAccount ? (
                  <span>Deleting...</span>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete My Account</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}