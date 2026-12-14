"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "@/components/custom-theme-provider";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Camera,
  User,
  Lock,
  Palette,
  Moon,
  Sun,
  Shield,
  ShieldOff,
  AlertCircle,
  Eye,
  Phone,
  EyeOff,
  Wallet,
  Plus,
  Trash2,
  Mail,
  Edit2,
  ChevronDown,
  Loader2,
  Globe,
  Image as ImageIcon,
  Check,
  X,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ─── Cover Banner Presets (public/BANNER_IMG/banner1.jfif to banner8.jfif) ──
const COVER_BANNERS = [
  { id: "banner1", label: "Banner 1", src: "/BANNER_IMG/banner1.jfif" },
  { id: "banner2", label: "Banner 2", src: "/BANNER_IMG/banner2.jfif" },
  { id: "banner3", label: "Banner 3", src: "/BANNER_IMG/banner3.jfif" },
  { id: "banner4", label: "Banner 4", src: "/BANNER_IMG/banner4.jfif" },
  { id: "banner5", label: "Banner 5", src: "/BANNER_IMG/banner5.jfif" },
  { id: "banner6", label: "Banner 6", src: "/BANNER_IMG/banner6.jfif" },
  { id: "banner7", label: "Banner 7", src: "/BANNER_IMG/banner7.jfif" },
  { id: "banner8", label: "Banner 8", src: "/BANNER_IMG/banner8.jfif" },
];

// ─── Design tokens (near-black cards + dark-green glow from the top edge) ────
// PANEL has no padding, so the cover can sit flush with its edges
const PANEL =
  "relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card " +
  "dark:bg-[#070908] dark:border-white/[0.07] dark:border-t-emerald-400/25 " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.11)_0%,rgba(16,185,129,0.03)_30%,rgba(0,0,0,0)_60%)]";

const CARD = `${PANEL} p-4 sm:p-5`;

const TILE =
  "rounded-xl border border-border bg-muted/30 " +
  "dark:border-white/[0.08] dark:bg-[#0b0d0c] " +
  "dark:bg-[linear-gradient(180deg,rgba(16,185,129,0.06)_0%,rgba(0,0,0,0)_55%)]";

const ACCENT = "text-emerald-600 dark:text-emerald-300";

const GREEN_TILE =
  "bg-emerald-900/10 dark:bg-[#0d3b2e] border border-emerald-500/20 dark:border-emerald-400/20";

// 16px text on phones stops iOS zooming in when a field is tapped
const INPUT =
  "h-11 w-full rounded-xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-base sm:text-sm outline-none transition-colors placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring-2 focus:ring-emerald-400/10";

// Compact variant for the payout wallet address field
const PAYOUT_INPUT =
  "h-11 w-full rounded-xl border border-border bg-muted/30 text-foreground " +
  "dark:border-white/10 dark:bg-white/[0.03] " +
  "text-[10px] font-mono outline-none transition-colors " +
  "placeholder:text-[10px] placeholder:text-muted-foreground/60 " +
  "focus:border-emerald-400/40 focus:ring -2 focus:ring-emerald-400/10 px-4";

const PRIMARY_BTN =
  "inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2.5 " +
  "border border-emerald-400/30 bg-[#0d3b2e] text-emerald-100 font-bold text-sm " +
  "transition-all hover:bg-[#11503d] hover:border-emerald-400/50 active:scale-[0.97] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const SECONDARY_BTN =
  "inline-flex w-full sm:w-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 py-2.5 " +
  "border border-border bg-muted/40 text-foreground font-semibold text-sm transition-all " +
  "dark:border-white/15 dark:bg-white/[0.04] hover:bg-muted dark:hover:bg-white/[0.08] " +
  "disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL = "block text-xs font-semibold text-muted-foreground";

const CARD_TITLE = "text-sm font-bold tracking-tight flex items-center gap-2 text-foreground";

const SK = "bg-muted dark:bg-white/[0.06]";

// ─── Loading Skeleton Components ───────────────────────────────────────────
// One small switch for every on/off setting
function Toggle({ label, on, onClick, disabled }: { label: string; on: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
        on ? "bg-emerald-600" : "bg-gray-300 dark:bg-white/15"
      }`}
    >
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function HeroBannerSkeleton() {
  return (
    <div className={PANEL}>
      <div className={`h-32 w-full sm:h-44 lg:h-52 ${SK} animate-pulse`} />
      <div className="flex items-end gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
        <div className={`-mt-8 h-20 w-20 rounded-full border-4 border-card dark:border-[#070908] ${SK} animate-pulse`} />
        <div className={`mb-2 h-4 w-32 rounded ${SK} animate-pulse`} />
      </div>
    </div>
  );
}

function AccountStatusSkeleton() {
  return (
    <div className={CARD}>
      <div className={`h-4 w-24 ${SK} rounded animate-pulse mb-4`} />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between items-center">
            <div className={`h-3 w-16 ${SK} rounded animate-pulse`} />
            <div className={`h-5 w-20 ${SK} rounded-full animate-pulse`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonalInfoSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center gap-2 mb-6">
        <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
        <div className={`h-4 w-32 ${SK} rounded animate-pulse`} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-1">
            <div className={`h-3 w-20 ${SK} rounded animate-pulse`} />
            <div className={`h-10 w-full ${SK} rounded-2xl animate-pulse`} />
          </div>
        ))}
        <div className="md:col-span-2 pt-2">
          <div className={`h-11 w-full ${SK} rounded-full animate-pulse`} />
        </div>
      </div>
    </div>
  );
}

function CryptoPayoutSkeleton() {
  return (
    <div className={CARD}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className={`w-4 h-4 ${SK} rounded animate-pulse`} />
          <div className={`h-4 w-32 ${SK} rounded animate-pulse`} />
        </div>
      </div>
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className={`flex items-center justify-between p-4 ${TILE}`}>
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-full ${SK} animate-pulse`} />
              <div className="space-y-2">
                <div className={`h-4 w-24 ${SK} rounded animate-pulse`} />
                <div className={`h-3 w-40 ${SK} rounded animate-pulse`} />
              </div>
            </div>
            <div className="flex gap-2">
              <div className={`w-8 h-8 ${SK} rounded-full animate-pulse`} />
              <div className={`w-8 h-8 ${SK} rounded-full animate-pulse`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SUPPORTED_CRYPTOS = [
  { name: "Bitcoin", symbol: "BTC", icon: "https://i.postimg.cc/pLhcx2Vd/bitcoin-128.png" },
  { name: "Solana", symbol: "SOL", icon: "https://i.postimg.cc/FzHG6vnh/solana-128.png" },
  { name: "Tether", symbol: "USDT", icon: "https://i.postimg.cc/nLKkcr6W/tether-128.png" },
  { name: "Ethereum", symbol: "ETH", icon: "https://i.postimg.cc/gJNH85kG/ethereum-128.png" },
  { name: "USD Coin", symbol: "USDC", icon: "https://i.postimg.cc/NGCx0WzT/usdc-128.png" },
];

interface PayoutAddress {
  id: string;
  crypto: (typeof SUPPORTED_CRYPTOS)[0];
  address: string;
}

const truncateAddress = (address: string, startChars: number = 6, endChars: number = 4) => {
  if (!address || address.length <= startChars + endChars) {
    return address;
  }
  return `${address.slice(0, startChars)}...${address.slice(-endChars)}`;
};

export default function UserSettingsPage() {
  const router = useRouter();

  const { setTheme, resolvedTheme } = useTheme();
  const darkMode = resolvedTheme === "dark";
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Personal Info State
  const [personalInfo, setPersonalInfo] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    country: "",
  });

  // Last values saved on the server
  const [savedInfo, setSavedInfo] = useState(personalInfo);

  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isSavingPayout, setIsSavingPayout] = useState(false);
  const [isLoadingCryptoAddresses, setIsLoadingCryptoAddresses] = useState(true);

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile avatar & cover image states
  const [profileImage, setProfileImage] = useState<string>("");
  const [coverImage, setCoverImage] = useState<string>("/BANNER_IMG/banner1.jfif");
  const [pendingCoverImage, setPendingCoverImage] = useState<string>("/BANNER_IMG/banner1.jfif");
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [isPublishingCover, setIsPublishingCover] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Member since & User role
  const [memberSince, setMemberSince] = useState("");
  const [userRole, setUserRole] = useState<string[]>([]);

  // Crypto Payout Settings
  const [payoutAddresses, setPayoutAddresses] = useState<PayoutAddress[]>([]);
  const [selectedCrypto, setSelectedCrypto] = useState(SUPPORTED_CRYPTOS[0]);
  const [walletAddress, setWalletAddress] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Confirmation dialog state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch("/api/user-dashboard/profile");
        const data = await response.json();

        if (data.success) {
          const user = data.user;
          const info = {
            username: user.username || "",
            name: user.fullName || "",
            email: user.email || "",
            phone: user.phone || "",
            country: user.country || "",
          };
          setPersonalInfo(info);
          setSavedInfo(info);
          setProfileImage(user.profileImage || "");
          const initialCover = user.coverImage || "/BANNER_IMG/banner1.jfif";
          setCoverImage(initialCover);
          setPendingCoverImage(initialCover);
          setUserRole(user.role || ["user"]);
          if (user.createdAt) {
            setMemberSince(
              new Date(user.createdAt)
                .toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
                .toUpperCase()
            );
          }
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        toast.error("Failed to load profile data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Load crypto addresses from database
  useEffect(() => {
    const fetchCryptoAddresses = async () => {
      setIsLoadingCryptoAddresses(true);
      try {
        const response = await fetch("/api/user-dashboard/crypto-addresses");
        const data = await response.json();

        if (data.success) {
          setPayoutAddresses(data.cryptoAddresses);
        }
      } catch (error) {
        console.error("Error fetching crypto addresses:", error);
      } finally {
        setIsLoadingCryptoAddresses(false);
      }
    };

    fetchCryptoAddresses();
  }, []);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPersonalInfo((prev) => ({ ...prev, [name]: value }));
  };

  // Publish selected cover image to user's DB
  const handlePublishCoverImage = async () => {
    setIsPublishingCover(true);
    try {
      const response = await fetch("/api/user-dashboard/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: savedInfo.username,
          fullName: savedInfo.name,
          phone: savedInfo.phone,
          country: savedInfo.country,
          coverImage: pendingCoverImage,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCoverImage(pendingCoverImage);
        setCoverModalOpen(false);
        toast.success("Cover image published to your profile");
      } else {
        toast.error(data.error || "Failed to publish cover image");
      }
    } catch (error) {
      console.error("Error publishing cover image:", error);
      toast.error("Failed to publish cover image");
    } finally {
      setIsPublishingCover(false);
    }
  };

  // Save Payout Address (Add or Update)
  const handleSavePayoutAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress.trim()) {
      toast.error("Please enter a wallet address");
      return;
    }

    setIsSavingPayout(true);

    try {
      const url = "/api/user-dashboard/crypto-addresses";
      const method = editingId ? "PUT" : "POST";

      const body = editingId
        ? { id: editingId, crypto: selectedCrypto, address: walletAddress.trim() }
        : { crypto: selectedCrypto, address: walletAddress.trim() };

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(editingId ? "Address updated successfully" : "New payout address added");

        const fetchResponse = await fetch("/api/user-dashboard/crypto-addresses");
        const fetchData = await fetchResponse.json();
        if (fetchData.success) {
          setPayoutAddresses(fetchData.cryptoAddresses);
        }

        setWalletAddress("");
        setShowAddForm(false);
        setEditingId(null);
      } else {
        toast.error(data.error || "Failed to save address");
      }
    } catch (error) {
      console.error("Error saving address:", error);
      toast.error("Failed to save address");
    } finally {
      setIsSavingPayout(false);
    }
  };

  const handleEdit = (address: PayoutAddress) => {
    setSelectedCrypto(address.crypto);
    setWalletAddress(address.address);
    setEditingId(address.id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    setDeleteTargetId(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;

    setIsDeleting(true);
    try {
      const response = await fetch(`/api/user-dashboard/crypto-addresses?id=${deleteTargetId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Address deleted");
        setPayoutAddresses((prev) => prev.filter((item) => item.id !== deleteTargetId));
      } else {
        toast.error(data.error || "Failed to delete address");
      }
    } catch (error) {
      console.error("Error deleting address:", error);
      toast.error("Failed to delete address");
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
      setDeleteTargetId(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmOpen(false);
    setDeleteTargetId(null);
  };

  const handleAddNew = () => {
    setWalletAddress("");
    setEditingId(null);
    setSelectedCrypto(SUPPORTED_CRYPTOS[0]);
    setShowAddForm(true);
  };

  // Profile image upload - uploads directly, no cropping
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("file", file, "profile-image.jpg");

      const response = await fetch("/api/user-dashboard/profile/image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setProfileImage(data.imageUrl);
        toast.success("Profile image uploaded successfully");
      } else {
        toast.error(data.error || "Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Profile update
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const response = await fetch("/api/user-dashboard/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: personalInfo.username,
          fullName: personalInfo.name,
          phone: personalInfo.phone,
          country: personalInfo.country,
          coverImage,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSavedInfo(personalInfo);
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsUpdating(false);
    }
  };

  // Password update
  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const response = await fetch("/api/user-dashboard/password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Password updated successfully");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(data.error || "Failed to update password");
      }
    } catch (error) {
      console.error("Error updating password:", error);
      toast.error("Failed to update password");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const openCoverPicker = () => {
    setPendingCoverImage(coverImage || "/BANNER_IMG/banner1.jfif");
    setCoverModalOpen(true);
  };

  const closePayoutForm = () => {
    setEditingId(null);
    setWalletAddress("");
    setShowAddForm(false);
  };

  const payoutFormOpen = showAddForm || payoutAddresses.length === 0;

  const statusCells = [
    { label: "Role", value: userRole.join(", ").toUpperCase() || "USER" },
    { label: "Verification", value: "Verified" },
    { label: "Member Since", value: memberSince || "N/A" },
    { label: "Payout Wallets", value: isLoadingCryptoAddresses ? "…" : String(payoutAddresses.length) },
  ];

  const fields = [
    { name: "username", label: "Username", type: "text", icon: User, span: "" },
    { name: "name", label: "Full Name", type: "text", icon: User, span: "" },
    { name: "email", label: "Email Address", type: "email", icon: Mail, span: "sm:col-span-2" },
    { name: "country", label: "Country", type: "text", icon: Globe, span: "" },
    { name: "phone", label: "Phone Number", type: "tel", icon: Phone, span: "" },
  ] as const;

  const passwordFields = [
    { label: "Current Password", value: currentPassword, set: setCurrentPassword, show: showCurrentPassword, toggle: setShowCurrentPassword, hint: "Enter current password" },
    { label: "New Password", value: newPassword, set: setNewPassword, show: showNewPassword, toggle: setShowNewPassword, hint: "At least 8 characters" },
    { label: "Confirm New Password", value: confirmPassword, set: setConfirmPassword, show: showConfirmPassword, toggle: setShowConfirmPassword, hint: "Repeat new password" },
  ];

  return (
    <div className="w-full pt-3 mb-8 lg:mb-4 md:pt-8">
      <div className="max-w-5xl mx-auto space-y-3 sm:space-y-4">
        {/* Page title */}
        {/* <div>
          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
            Profile &amp; Settings
          </h1>
          <p className="text-muted-foreground text-xs mt-0.5">
            Manage your identity, cover banner, and preferences
          </p>
        </div> */}

        {/* ─── Identity: cover + avatar ─── */}
        {isLoading ? (
          <HeroBannerSkeleton />
        ) : (
          <section aria-label="Identity" className={PANEL}>
            <div className="relative h-32 w-full sm:h-44 lg:h-52 bg-[#06120c]">
              <img
                src={coverImage || "/BANNER_IMG/banner1.jfif"}
                alt="Profile Cover"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <button
                type="button"
                onClick={openCoverPicker}
                className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition hover:border-emerald-400/50 hover:bg-black/80"
              >
                {/* <ImageIcon className="h-3.5 w-3.5 text-emerald-300" /> */}
                Change cover
              </button>
            </div>

            <div className="flex items-end gap-3 px-4 pb-4 sm:gap-4 sm:px-5 sm:pb-5">
              <div className="relative -mt-8 shrink-0 sm:-mt-10">
                <div className="h-25 w-25 overflow-hidden rounded-full border-4 border-card bg-[#0d3b2e] shadow-lg dark:border-[#070908] sm:h-24 sm:w-24">
                  <img
                    src={profileImage || "https://github.com/shadcn.png"}
                    alt="Avatar"
                    className="h-full w-full object-cover"
                  />
                </div>
                <label
                  title="Update avatar"
                  className="absolute bottom-1 right-0 cursor-pointer rounded-full border border-emerald-400/40 bg-[#0d3b2e] p-1.5 text-emerald-100 shadow transition-colors hover:bg-[#11503d]"
                >
                  {isUploadingImage ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Camera className="h-3 w-3" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    aria-label="Update avatar"
                    disabled={isUploadingImage}
                    onChange={handleImageUpload}
                  />
                </label>
              </div>
              <div className="min-w-0 pt-3">
                <h2 className="truncate text-base font-extrabold tracking-tight text-foreground sm:text-lg">
                  {personalInfo.username || "Investor"}
                </h2>
                <p className="truncate text-[11px] text-muted-foreground">
                  {personalInfo.email || "Investor Account"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ─── Account Status ─── */}
        {isLoading ? (
          <AccountStatusSkeleton />
        ) : (
          <section className={CARD}>
            <h3 className={`${CARD_TITLE} mb-3`}>
              <Shield className={`h-3.5 w-3.5 ${ACCENT}`} /> Account Status
            </h3>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border dark:border-white/[0.08] dark:bg-white/[0.08] md:grid-cols-4">
              {statusCells.map((cell) => (
                <div key={cell.label} className="min-w-0 bg-card px-3 py-2.5 dark:bg-[#0b0d0c]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{cell.label}</p>
                  <p className="mt-1 text-xs font-bold text-foreground">{cell.value}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-5">
          {/* Left: details and money */}
          <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-3">
            {isLoading ? (
              <PersonalInfoSkeleton />
            ) : (
              <form onSubmit={handleProfileUpdate} className={CARD}>
                <h3 className={`${CARD_TITLE} mb-4`}>
                  <User className={`h-3.5 w-3.5 ${ACCENT}`} /> Personal Information
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {fields.map((field) => (
                    <div key={field.name} className={`space-y-1 ${field.span}`}>
                      <label htmlFor={field.name} className={LABEL}>{field.label}</label>
                      <div className="relative">
                        <field.icon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          value={personalInfo[field.name]}
                          onChange={handleInputChange}
                          readOnly={field.name === "email"}
                          className={`${INPUT} pl-9 pr-3 ${field.name === "email" ? "cursor-not-allowed opacity-70" : ""}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <button type="submit" disabled={isUpdating} className={PRIMARY_BTN}>
                    {isUpdating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
                      </>
                    ) : (
                      "Update Profile"
                    )}
                  </button>
                </div>
              </form>
            )}

            {isLoadingCryptoAddresses ? (
              <CryptoPayoutSkeleton />
            ) : (
              <section className={CARD}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className={CARD_TITLE}>
                    <Wallet className={`h-3.5 w-3.5 ${ACCENT}`} /> Payout Settings
                  </h3>
                  {!payoutFormOpen && (
                    <button type="button" onClick={handleAddNew} className={`flex cursor-pointer items-center gap-1 text-xs font-semibold ${ACCENT} hover:underline`}>
                      <Plus className="h-3.5 w-3.5" /> Add New
                    </button>
                  )}
                </div>

                {payoutAddresses.length > 0 && (
                  <div className="space-y-2">
                    {payoutAddresses.map((item) => (
                      <div key={item.id} className={`flex items-center justify-between gap-2 px-3 py-2 ${TILE}`}>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${GREEN_TILE}`}>
                            <img src={item.crypto.icon} alt={item.crypto.name} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-foreground">
                              {item.crypto.name}{" "}
                              <span className="font-mono text-[9px] text-muted-foreground">({item.crypto.symbol})</span>
                            </p>
                            <p className="truncate font-mono text-[10px] text-muted-foreground">
                              {truncateAddress(item.address)}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center">
                          <button type="button" onClick={() => handleEdit(item)} aria-label={`Edit ${item.crypto.name} address`} className="cursor-pointer p-1.5 text-muted-foreground transition-colors hover:text-emerald-500">
                            <Edit2 className="h-3 w-3" />
                          </button>
                          <button type="button" onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.crypto.name} address`} className="cursor-pointer p-1.5 text-muted-foreground transition-colors hover:text-destructive">
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {payoutFormOpen && (
                  <form onSubmit={handleSavePayoutAddress} className={`space-y-3 ${payoutAddresses.length ? "mt-4 border-t border-border pt-4 dark:border-white/[0.07]" : ""}`}>
                    <div className="space-y-1">
                      <label className={LABEL}>Payout Currency</label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className={`w-full flex cursor-pointer items-center justify-between h-11 gap-3 px-4 text-sm transition-colors hover:bg-emerald-500/10 ${TILE}`}
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={selectedCrypto.icon}
                                alt={selectedCrypto.name}
                                className="w-5 h-5"
                              />
                              <span className="font-semibold text-foreground">
                                {selectedCrypto.name}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-mono">
                                ({selectedCrypto.symbol})
                              </span>
                            </div>
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-64">
                          {SUPPORTED_CRYPTOS.map((crypto) => (
                            <DropdownMenuItem
                              key={crypto.symbol}
                              onClick={() => setSelectedCrypto(crypto)}
                              className="flex items-center gap-2 cursor-pointer text-xs"
                            >
                              <img src={crypto.icon} alt={crypto.name} className="w-4 h-4" />
                              <span className="font-medium">{crypto.name}</span>
                              <span className="text-[10px] text-muted-foreground font-mono ml-auto">
                                {crypto.symbol}
                              </span>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="space-y-1">
                      <label className={LABEL}>Wallet Address</label>
                      <input
                        type="text"
                        value={walletAddress}
                        onChange={(e) => setWalletAddress(e.target.value)}
                        placeholder={`Enter ${selectedCrypto.symbol} wallet address`}
                        className={PAYOUT_INPUT}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      {payoutAddresses.length > 0 && (
                        <button type="button" onClick={closePayoutForm} className={SECONDARY_BTN}>
                          Cancel
                        </button>
                      )}
                      <button type="submit" disabled={isSavingPayout} className={PRIMARY_BTN}>
                        {isSavingPayout ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving...
                          </>
                        ) : editingId ? (
                          "Update Address"
                        ) : (
                          "Save Address"
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}
          </div>

          {/* Right: security and preferences */}
          <div className="min-w-0 space-y-3 sm:space-y-4 lg:col-span-2">
            <section className={CARD}>
              <h3 className={`${CARD_TITLE} mb-4`}>
                <Lock className={`h-3.5 w-3.5 ${ACCENT}`} /> Security
              </h3>
              <form onSubmit={handlePasswordUpdate} className="space-y-3">
                {passwordFields.map((field) => (
                  <div key={field.label} className="space-y-1">
                    <label className={LABEL}>{field.label}</label>
                    <div className="relative">
                      <input
                        type={field.show ? "text" : "password"}
                        value={field.value}
                        onChange={(e) => field.set(e.target.value)}
                        placeholder={field.hint}
                        aria-label={field.label}
                        className={`${INPUT} pl-3 pr-9`}
                      />
                      <button type="button" onClick={() => field.toggle(!field.show)} aria-label={`Show ${field.label}`} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground">
                        {field.show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                ))}
                <div className="flex justify-end pt-1">
                  <button type="submit" disabled={isUpdatingPassword} className={PRIMARY_BTN}>
                    {isUpdatingPassword ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Updating...
                      </>
                    ) : (
                      "Update Password"
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4 dark:border-white/[0.07]">
                <div>
                  <p className="text-xs font-semibold text-foreground">Two-Factor Authentication</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Extra check for sign-ins and withdrawals</p>
                </div>
                <Toggle
                  label="Two-Factor Authentication"
                  on={twoFactorEnabled}
                  onClick={() => {
                    const next = !twoFactorEnabled;
                    setTwoFactorEnabled(next);
                    toast.info(next ? "2FA preference enabled" : "2FA preference disabled");
                  }}
                />
              </div>
            </section>

            <section className={CARD}>
              <h3 className={`${CARD_TITLE} mb-3`}>
                <Palette className={`h-3.5 w-3.5 ${ACCENT}`} /> Appearance
              </h3>
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  {mounted && darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-yellow-500" />}
                  Dark Mode
                </p>
                <Toggle label="Dark Mode" on={mounted && darkMode} onClick={toggleTheme} disabled={!mounted} />
              </div>
            </section>

            <section className={`${CARD} !border-rose-500/25`}>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-rose-500">
                <AlertCircle className="h-3.5 w-3.5" /> Danger Zone
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Contact support or review account closure terms before proceeding.
              </p>
              <button
                type="button"
                onClick={() => toast.info("Please contact support to request account closure.")}
                className="mt-3 w-full cursor-pointer rounded-full border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-500 transition-colors hover:bg-rose-500/20 sm:w-auto"
              >
                Request Closure
              </button>
            </section>
          </div>
        </div>
      </div>

      {/* ─── Cover picker: bottom sheet on phones ─── */}
      {coverModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:px-4"
          onClick={() => !isPublishingCover && setCoverModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose cover image"
            className="flex max-h-[85dvh] w-full max-w-2xl flex-col rounded-t-3xl border border-border bg-card dark:border-white/[0.1] dark:bg-[#070908] sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3 dark:border-white/[0.07]">
              <h3 className="text-sm font-bold text-foreground">Choose cover image</h3>
              <button type="button" aria-label="Close" onClick={() => !isPublishingCover && setCoverModalOpen(false)} className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-muted/50 hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 overflow-y-auto p-4">
              <div className="relative mb-3 h-28 w-full overflow-hidden rounded-xl bg-[#06120c] sm:h-40">
                <img src={pendingCoverImage} alt="Selected cover preview" className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {COVER_BANNERS.map((banner) => {
                  const isSelected = pendingCoverImage === banner.src;
                  return (
                    <button
                      key={banner.id}
                      type="button"
                      onClick={() => setPendingCoverImage(banner.src)}
                      aria-pressed={isSelected}
                      className={`relative aspect-[16/9] cursor-pointer overflow-hidden rounded-lg border transition-all ${
                        isSelected
                          ? "border-emerald-400 ring-2 ring-emerald-400/40"
                          : "border-border hover:border-emerald-400/40 dark:border-white/10"
                      }`}
                    >
                      <img src={banner.src} alt={banner.label} className="absolute inset-0 h-full w-full object-cover" />
                      {isSelected && (
                        <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 text-black">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border px-4 py-3 dark:border-white/[0.07]">
              <button type="button" disabled={isPublishingCover} onClick={() => setCoverModalOpen(false)} className={SECONDARY_BTN}>
                Cancel
              </button>
              <button type="button" disabled={isPublishingCover} onClick={handlePublishCoverImage} className={PRIMARY_BTN}>
                {isPublishingCover ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Publishing...
                  </>
                ) : (
                  "Publish"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Payout Address Confirmation Modal ─── */}
      {deleteConfirmOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
          onClick={() => !isDeleting && cancelDelete()}
        >
          <div
            className={`${CARD} w-full max-w-sm p-6`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-foreground">Delete Payout Address</h3>
            <p className="text-xs text-muted-foreground mt-1.5">
              Are you sure you want to remove this saved payout wallet address?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={cancelDelete}
                className={`${SECONDARY_BTN} flex-1 text-xs`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/15 text-xs font-bold text-rose-500 hover:bg-rose-500/25 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Deleting...
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}