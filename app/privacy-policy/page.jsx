"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
  const router = useRouter();
  const [lastPage, setLastPage] = useState(null); // Store last visited page
  const [referrerIsExternal, setReferrerIsExternal] = useState(false);

  useEffect(() => {
    const referrer = document.referrer;

    if (!referrer || !referrer.startsWith(window.location.origin)) {
      setReferrerIsExternal(true);
    } else {
      setLastPage(referrer);
    }
  }, []);

  const handleBack = () => {
    if (referrerIsExternal) {
      if (lastPage) {
        router.push(lastPage);
      } else {
        router.push("/");
      }
    } else {
      router.back();
    }
  };

  return (
    <div className="min-h-screen bg-[var(--primary-bg)] text-[var(--contrast-color)] transition-colors duration-200">
      {/* Header */}
      <div className="bg-[var(--component-bg)] border-b border-[var(--primary-border-color)] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 h-16">
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-[var(--secondary-bg)] hover:bg-[var(--modal-option-hover)] border border-[var(--primary-border-color)] transition-all duration-200 group cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
              <span className="text-sm font-medium">Back</span>
            </button>
            <div className="flex items-center space-x-3 w-full">
              <div>
                <h1 className="text-xl font-bold">Privacy Policy</h1>
              </div>
            </div>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-[var(--component-bg)] border border-[var(--primary-border-color)] rounded-xl p-8 shadow-sm">
          <div className="prose prose-gray max-w-none">
            <div className="text-[var(--components-main-color)] leading-relaxed space-y-6 text-base">
              <p>
                Your privacy is important to us. It is [Your SaaS Name]'s policy
                to respect your privacy regarding any information we may collect
                from you across our application, website, and other services we
                own and operate.
              </p>

              <p>
                We only ask for personal information when it is truly needed to
                provide a service to you. We collect it by fair and lawful
                means, with your knowledge and consent. Our commitment to
                transparency ensures that you understand exactly what
                information we collect and why we need it.
              </p>

              <p>
                You may sign up using your Google account, in which case your
                account username will be prefilled with your name and public
                profile picture. This integration is designed for your
                convenience and follows Google's established security standards
                while maintaining our own strict privacy commitments.
              </p>

              <p>
                We only retain collected information for as long as necessary to
                provide you with the requested service. Any data we store is
                protected within commercially acceptable means to prevent loss,
                theft, unauthorized access, disclosure, copying, use, or
                modification. We employ industry-standard security measures and
                regularly review our data protection practices to ensure your
                information remains secure.
              </p>

              <p>
                We do not sell, rent, or trade your personal information to
                third parties. We also do not share any personally identifying
                information publicly or with third parties, except when required
                by law or when necessary to provide core services. Your trust is
                paramount to us, and we maintain strict policies to protect your
                personal data from unauthorized disclosure.
              </p>
              
              <p>
                Our website or application may contain links to external sites
                that are not operated by us. Please note that we have no control
                over the content and practices of these external sites, and
                cannot accept responsibility or liability for their respective
                privacy policies. We encourage you to review the privacy
                policies of any external sites you visit through our service.
              </p>

              <p>
                Your continued use of our service will be regarded as acceptance
                of our practices regarding privacy and personal information. If
                you have any questions about how we handle user data and
                personal information, or if you wish to exercise any of your
                privacy rights, please contact us through our support channels.
                We are committed to addressing any privacy concerns promptly and
                transparently.
              </p>

              <p>
                We may update this privacy policy from time to time to reflect
                changes in our practices, legal requirements, or service
                offerings. When we make significant changes, we will notify you
                through the service or via email. We encourage you to review
                this policy periodically to stay informed about how we protect
                your privacy.
              </p>

              <p className="text-sm text-[var(--contrast-color)] font-medium mt-4">
                Last Updated: January 15, 2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
