import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  User,
  Package,
  MapPin,
  Lock,
  Heart,
  Smartphone,
  Mail,
  Home,
  Building2,
  Hash,
  Landmark,
  Loader2,
  ShoppingBag,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import FixedSiteHeader from "@/components/layout/FixedSiteHeader";
import HeaderSpacer from "@/components/layout/HeaderSpacer";
import Footer from "@/components/home/Footer";
import AuthModal from "@/components/AuthModal";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { useMyOrders } from "@/hooks/useOrdersQuery";
import AddressBook from "@/components/account/AddressBook";
import AccountOrderDetail from "@/components/account/AccountOrderDetail";
import OrderCard from "@/components/orders/OrderCard";
import AccountSidebar, {
  ACCOUNT_NAV_ITEMS,
  type AccountTab,
} from "@/components/account/AccountSidebar";
import WishlistCard from "@/components/wishlist/WishlistCard";
import { usePincodeDelivery } from "@/hooks/usePincodeDelivery";
import { useDashboardBodyScrollLock } from "@/hooks/useDashboardBodyScrollLock";
import { cn } from "@/lib/utils";
import ErrorBoundary from "@/components/ErrorBoundary";
import EmailChangeOtpModal from "@/components/account/EmailChangeOtpModal";

const Field = ({
  icon: Icon,
  label,
  children,
  required,
  className,
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
  required?: boolean;
  className?: string;
}) => (
  <div className={className}>
    <label className="flex items-center gap-1.5 text-xs font-body font-medium text-muted-foreground mb-1.5">
      <Icon className="w-3.5 h-3.5" />
      {label}
      {required && <span className="text-primary">*</span>}
    </label>
    {children}
  </div>
);

const PasswordField = ({
  label,
  value,
  onChange,
  show,
  onToggle,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggle: () => void;
  required?: boolean;
}) => (
  <div>
    <label className="flex items-center gap-1.5 text-xs font-body font-medium text-muted-foreground mb-1.5">
      <Lock className="w-3.5 h-3.5" />
      {label}
      {required && <span className="text-primary">*</span>}
    </label>
    <div className="relative">
      <Input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="font-body pr-10"
        required={required}
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  </div>
);

const AccountPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    user,
    isAuthenticated,
    isLoading: authLoading,
    logout,
    updateProfile,
    requestEmailChange,
    verifyEmailChange,
    resendEmailChangeOtp,
    changePassword,
  } = useAuth();
  const { items: wishlistItems, totalItemCount } = useWishlist();
  const {
    pincodeLoading,
    deliveryStatus,
    deliveryMessage,
    handlePincodeChange,
    ensureDeliverable,
    canSave: canSaveProfileAddress,
  } = usePincodeDelivery();

  const tabParam = searchParams.get("tab") as AccountTab | null;
  const selectedOrderId = searchParams.get("orderId");
  const orderView = searchParams.get("view");
  const activeTab: AccountTab =
    selectedOrderId
      ? "orders"
      : tabParam && ACCOUNT_NAV_ITEMS.some((n) => n.id === tabParam)
        ? tabParam
        : "profile";

  const { data: orders = [], isLoading: ordersLoading } = useMyOrders();
  useDashboardBodyScrollLock(!authLoading && !!user);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [emailChangeOpen, setEmailChangeOpen] = useState(false);
  const [pendingNewEmail, setPendingNewEmail] = useState("");
  const [emailChangeVerifying, setEmailChangeVerifying] = useState(false);
  const [emailChangeError, setEmailChangeError] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      const userEmail = user.email || "";
      setEmail(userEmail);
      setOriginalEmail(userEmail);
      setAddress(user.profile?.address || "");
      setCity(user.profile?.city || "");
      setState(user.profile?.state || "");
      setPincode(user.profile?.pincode || "");
      setLandmark(user.profile?.landmark || "");
    }
  }, [user]);

  const setTab = (tab: AccountTab) => setSearchParams({ tab });

  const openOrderDetail = (orderId: string, view?: "track") => {
    const params = new URLSearchParams({ tab: "orders", orderId });
    if (view === "track") params.set("view", "track");
    setSearchParams(params);
  };

  const closeOrderDetail = () => setSearchParams({ tab: "orders" });

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setEmailChangeError("");
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const currentEmail = originalEmail.trim().toLowerCase();

      if (trimmedEmail && trimmedEmail !== currentEmail) {
        const result = await requestEmailChange(trimmedEmail);
        setPendingNewEmail(result.newEmail);
        setEmailChangeOpen(true);
        setEmail(currentEmail);
        return;
      }

      await updateProfile({ name: name.trim() });
      setOriginalEmail(currentEmail);
    } catch (err) {
      if (err instanceof Error) setEmailChangeError(err.message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddressSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const pin = pincode.replace(/\D/g, "").slice(0, 6);
    const deliverable = await ensureDeliverable(pin);
    if (!deliverable) return;

    setProfileSaving(true);
    try {
      await updateProfile({
        profile: {
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pin,
          landmark: landmark.trim(),
        },
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    const current = currentPassword.trim();
    const next = newPassword.trim();
    const confirm = confirmPassword.trim();

    if (!current || !next || !confirm) {
      setPasswordError("Please fill in all password fields");
      return;
    }
    if (next.length < 8) {
      setPasswordError("New password must be at least 8 characters");
      return;
    }
    if (next !== confirm) {
      setPasswordError("New password and confirm password do not match");
      return;
    }
    if (current === next) {
      setPasswordError("New password must be different from current password");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword(current, next);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
    } catch (error: any) {
      setPasswordError(error.message || "Failed to change password");
    } finally {
      setPasswordSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[100dvh] overflow-hidden bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background max-lg:overflow-x-hidden lg:flex lg:h-screen lg:flex-col lg:overflow-hidden">
      <FixedSiteHeader />
      <HeaderSpacer />
      <AuthModal />
      <CartDrawer />
      <WishlistDrawer />
      <EmailChangeOtpModal
        open={emailChangeOpen}
        currentEmail={originalEmail}
        newEmail={pendingNewEmail}
        isVerifying={emailChangeVerifying}
        error={emailChangeError || undefined}
        onClose={() => {
          setEmailChangeOpen(false);
          setPendingNewEmail("");
          setEmailChangeError("");
        }}
        onVerify={async (otp) => {
          setEmailChangeVerifying(true);
          setEmailChangeError("");
          try {
            await verifyEmailChange(otp);
            setEmail(pendingNewEmail);
            setOriginalEmail(pendingNewEmail);
          } catch (err) {
            const message = err instanceof Error ? err.message : "Verification failed";
            setEmailChangeError(message);
            throw err;
          } finally {
            setEmailChangeVerifying(false);
          }
        }}
        onResend={async () => {
          setEmailChangeError("");
          try {
            await resendEmailChangeOtp();
          } catch (err) {
            setEmailChangeError(err instanceof Error ? err.message : "Could not resend code");
          }
        }}
      />

      <div className="lg:flex lg:flex-1 lg:min-h-0 lg:overflow-hidden w-full">
        <div className="flex flex-col lg:flex-row lg:flex-1 lg:min-h-0 lg:overflow-hidden w-full max-lg:px-4 max-lg:py-10 lg:max-w-none lg:px-0 lg:py-0">
          <AccountSidebar
            user={user}
            activeTab={activeTab}
            wishlistCount={totalItemCount}
            onTabChange={setTab}
            onLogout={logout}
          />

          <div className="flex-1 min-w-0 max-lg:mt-8 lg:h-full lg:overflow-y-auto lg:overflow-x-hidden lg:px-6 lg:py-8 lg:pr-9">
            <div className="mb-8 lg:max-w-4xl">
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-body mb-2">My Account</p>
              <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">Account Settings</h1>
            </div>

            <div className="lg:max-w-4xl">
            <ErrorBoundary fallbackTitle="This section couldn't load">
            {activeTab === "profile" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                <SectionHeader icon={User} title="Personal Information" subtitle="Update your name and contact details" />
                <form onSubmit={handleProfileSave} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field icon={User} label="Full Name" required>
                      <Input value={name} onChange={(e) => setName(e.target.value)} required className="font-body" />
                    </Field>
                    <Field icon={Smartphone} label="Mobile Number">
                      <Input value={user.mobileNumber} disabled className="font-body bg-muted/50 cursor-not-allowed" />
                      <p className="text-[10px] text-muted-foreground mt-1">Cannot be changed</p>
                    </Field>
                    <Field icon={Mail} label="Email Address" className="sm:col-span-2">
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="font-body"
                      />
                      <p className="text-[10px] text-muted-foreground mt-1">
                        Changing your email sends a verification code to your current address.
                      </p>
                    </Field>
                  </div>
                  <SaveButton loading={profileSaving} label="Save Changes" />
                </form>
              </div>
            )}

            {activeTab === "address" && (
              <div className="space-y-6">
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                <SectionHeader icon={MapPin} title="Saved Addresses" subtitle="Manage delivery addresses for checkout" />
                <AddressBook />
              </div>
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                <SectionHeader icon={MapPin} title="Profile Address (legacy)" subtitle="Synced to your account profile" />
                <form onSubmit={handleAddressSave} className="space-y-5">
                  <Field icon={Home} label="Street Address" required>
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      rows={3}
                      required
                      placeholder="House no., Street, Area"
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field icon={Building2} label="City" required>
                      <Input value={city} onChange={(e) => setCity(e.target.value)} required className="font-body" />
                    </Field>
                    <Field icon={MapPin} label="State" required>
                      <Input
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        required
                        readOnly={deliveryStatus === "available"}
                        className={cn("font-body", deliveryStatus === "available" && "bg-muted/40")}
                      />
                    </Field>
                    <Field icon={Hash} label="Pincode" required>
                      <div className="relative">
                        <Input
                          value={pincode}
                          onChange={(e) => {
                            const pin = e.target.value.replace(/\D/g, "").slice(0, 6);
                            setPincode(pin);
                            void handlePincodeChange(pin, (lookup) => {
                              setCity(lookup.city);
                              setState(lookup.state);
                            });
                          }}
                          maxLength={6}
                          required
                          className="font-body"
                        />
                        {pincodeLoading ? (
                          <Loader2 className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />
                        ) : null}
                      </div>
                    </Field>
                    <Field icon={Landmark} label="Landmark (Optional)">
                      <Input value={landmark} onChange={(e) => setLandmark(e.target.value)} className="font-body" />
                    </Field>
                  </div>
                  {deliveryMessage ? (
                    <p
                      className={cn(
                        "flex items-center gap-1.5 text-xs font-body font-medium",
                        deliveryStatus === "available" ? "text-emerald-700" : "text-red-600",
                      )}
                    >
                      {deliveryStatus === "available" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      {deliveryMessage}
                    </p>
                  ) : null}
                  <SaveButton
                    loading={profileSaving}
                    label="Save Address"
                    disabled={!canSaveProfileAddress}
                  />
                </form>
              </div>
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                <SectionHeader icon={Heart} title="My Wishlist" subtitle="Items you've saved for later" />
                {wishlistItems.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-8 h-8 text-primary/30" />
                    </div>
                    <p className="font-display text-lg text-foreground/80 mb-1">Your wishlist is empty</p>
                    <p className="font-body text-sm text-muted-foreground mb-6">
                      Save pieces you love while browsing
                    </p>
                    <Link
                      to="/#arrivals"
                      className="inline-flex px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-body text-sm font-medium"
                    >
                      Explore Collection
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {wishlistItems.map((item) => (
                      <WishlistCard key={item.productId} item={item} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "orders" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                {selectedOrderId ? (
                  <AccountOrderDetail
                    orderId={selectedOrderId}
                    view={orderView}
                    onBack={closeOrderDetail}
                  />
                ) : (
                  <>
                    <SectionHeader icon={Package} title="My Orders" subtitle="Track and view your order history" />
                    {ordersLoading ? (
                      <div className="flex justify-center py-16">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      </div>
                    ) : orders.length === 0 ? (
                      <div className="text-center py-16">
                        <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center mx-auto mb-4">
                          <ShoppingBag className="w-8 h-8 text-primary/30" />
                        </div>
                        <p className="font-display text-lg text-foreground/80 mb-1">No orders yet</p>
                        <p className="font-body text-sm text-muted-foreground mb-6">Orders appear here after checkout</p>
                        <Link
                          to="/#arrivals"
                          className="inline-flex px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-body text-sm font-medium"
                        >
                          Start Shopping
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <OrderCard
                            key={order._id}
                            order={order}
                            onViewDetails={(id) => openOrderDetail(id)}
                            onTrackOrder={(id) => openOrderDetail(id, "track")}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === "security" && (
              <div className="bg-card border border-border/60 rounded-2xl p-6 md:p-8 shadow-sm">
                <SectionHeader icon={Shield} title="Security" subtitle="Change your account password" />
                <form onSubmit={handlePasswordChange} className="space-y-5 max-w-md">
                  <PasswordField
                    label="Current Password"
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    show={showCurrent}
                    onToggle={() => setShowCurrent(!showCurrent)}
                    required
                  />
                  <PasswordField
                    label="New Password"
                    value={newPassword}
                    onChange={setNewPassword}
                    show={showNew}
                    onToggle={() => setShowNew(!showNew)}
                    required
                  />
                  <PasswordField
                    label="Confirm New Password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    show={showNew}
                    onToggle={() => setShowNew(!showNew)}
                    required
                  />
                  {passwordError && (
                    <p className="text-xs text-destructive font-body bg-destructive/5 border border-destructive/20 rounded-lg px-3 py-2">
                      {passwordError}
                    </p>
                  )}
                  {confirmPassword && newPassword !== confirmPassword && !passwordError && (
                    <p className="text-xs text-destructive">Passwords do not match</p>
                  )}
                  <p className="text-[11px] text-muted-foreground font-body">
                    Use at least 8 characters with letters and numbers for a strong password.
                  </p>
                  <SaveButton
                    loading={passwordSaving}
                    label="Update Password"
                    disabled={
                      !currentPassword.trim() ||
                      !newPassword.trim() ||
                      newPassword !== confirmPassword ||
                      newPassword.length < 8
                    }
                  />
                </form>
              </div>
            )}
            </ErrorBoundary>
            </div>
          </div>
        </div>
      </div>
      <div className="lg:hidden">
        <Footer />
      </div>
    </div>
  );
};

const SectionHeader = ({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof User;
  title: string;
  subtitle: string;
}) => (
  <div className="flex items-center gap-3 mb-6 pb-6 border-b border-border/50">
    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
      <Icon className="w-5 h-5 text-primary" />
    </div>
    <div>
      <h2 className="font-display text-xl font-medium text-foreground">{title}</h2>
      <p className="text-xs text-muted-foreground font-body mt-0.5">{subtitle}</p>
    </div>
  </div>
);

const SaveButton = ({
  loading,
  label,
  disabled,
}: {
  loading: boolean;
  label: string;
  disabled?: boolean;
}) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-body text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
  >
    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
    {label}
  </button>
);

export default AccountPage;
