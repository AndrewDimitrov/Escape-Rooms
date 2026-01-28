"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

export default function TermsOfService() {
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
    if (window.history.length > 2) {
      router.back();
    } else {
      router.push("/");
    }
  };

  const sections = [
    {
      id: "introduction",
      title: "1. Introduction",
      content:
        "By using GoEscapify you confirm your acceptance of, and agree to be bound by these terms and conditions. ",
    },
    {
      id: "agreement",
      title: "2. Agreement to Terms and Conditions",
      content:
        "This Agreement takes effect on the date on which you first use the GoEscapify application. By accessing or using our service, you acknowledge that you have read, understood, and agree to be bound by these terms.",
    },
    {
      id: "license",
      title: "3. License",
      content:
        "You are granted a non-exclusive, non-transferable, limited license to use the GoEscapify software and services solely for your business purposes. You may not copy, distribute, sell, or lease any part of the software. This license is revocable and may be terminated at any time for violation of these terms.",
    },
    {
      id: "data-handling",
      title: "4. Data Handling",
      content:
        "We do not sell, rent, or trade your data to any third parties. While we take reasonable measures to protect your information using industry-standard security practices, you acknowledge that no system is completely secure. By using the service, you agree that we are not liable for any data leaks, breaches, or unauthorized access beyond our reasonable control.",
    },
    {
      id: "user-responsibilities",
      title: "5. User Responsibilities",
      content:
        "You are responsible for any content or data you upload to the Service. You agree not to use the Service for unlawful activities or in ways that could harm the Service or other users. This includes but is not limited to: uploading malicious content, attempting to breach security measures, or violating intellectual property rights.",
    },
    {
      id: "availability",
      title: "6. Availability and Support",
      content:
        "We aim to keep the Service available and functional but do not guarantee uninterrupted or error-free operation. We may modify, suspend, or discontinue parts of the Service at any time without notice. We will make reasonable efforts to provide advance notice of planned maintenance when possible.",
    },
    {
      id: "liability",
      title: "7. Limitation of Liability",
      content:
        "We do not guarantee that the Service will always be available, uninterrupted, or error-free, and minor issues such as visual misalignments, hosting interruptions, or other non-critical errors shall not be considered grounds for liability. The Service is provided “as is” without warranties of any kind. To the maximum extent permitted by law, we are not liable for any damages, losses, or interruptions resulting from your use of the Service, except in cases where the Service directly causes critical damages. In such cases, our maximum liability shall be limited to the fees you have paid to us for the Service in the preceding one (1) month.",
    },
    {
      id: "termination",
      title: "8. Termination",
      content:
        "We reserve the right to suspend or terminate your access to the Service if you violate these Terms or engage in harmful activities. You may terminate your account at any time by contacting our support team. Upon termination, your right to use the Service will cease immediately.",
    },
    {
      id: "changes",
      title: "9. Changes to the Terms",
      content:
        "We may update these Terms from time to time to reflect changes in our practices or for legal, regulatory, or operational reasons. Continued use of the Service after changes are posted constitutes acceptance of the updated Terms. We will notify users of significant changes via email or through the Service interface.",
    },
    {
      id: "governing-law",
      title: "10. Governing Law",
      content:
        "These Terms are governed by and construed in accordance with the laws of the location of residence of the creator, without regard to its conflict of law principles. Any legal action or proceeding arising under these Terms shall be brought exclusively in the courts located in the creator’s place of residence, and you consent to their jurisdiction.",
    },
    {
      id: "third-party",
      title: "11. Third-Party Services",
      content:
        "GoEscapify may integrate with or rely on third-party services (e.g., Google Sign-In, Stripe). We are not responsible for the content, policies, or practices of these providers. Your use of such services is subject to their respective terms and privacy policies.",
    },
    {
      id: "payments",
      title: "12. Payments and Refunds",
      content:
        "If any part of the Service requires payment, all fees are billed in advance and are non-refundable unless otherwise stated. We reserve the right to change pricing at any time. Continued use of any paid Service constitutes acceptance of any changes.",
    },
    {
      id: "eligibility",
      title: "13. Eligibility",
      content:
        "You must be at least 13 years old (or 16 in the EU) to use GoEscapify. By using the Service, you confirm that you meet the minimum age requirement.",
    },
    {
      id: "dispute",
      title: "14. Dispute Resolution",
      content:
        "If a dispute arises, we encourage you to contact us first for an informal resolution. If no resolution is reached, the dispute may be resolved through arbitration or small claims court, depending on applicable law.",
    },
  ];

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
                <h1 className="text-xl font-bold">Terms of Service</h1>
              </div>
            </div>
            <div className="w-20"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Terms Sections */}
        <div className="space-y-6">
          {sections.map((section, index) => (
            <div
              key={section.id}
              className="group p-6 rounded-xl bg-[var(--component-bg)] border border-[var(--primary-border-color)] hover:border-blue-500/30 transition-all duration-300 shadow-sm hover:shadow-md"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-3 group-hover:text-blue-500 transition-colors duration-300">
                    {section.title}
                  </h3>
                  <p className="text-[var(--components-main-color)] leading-relaxed">
                    {section.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-sm text-[var(--contrast-color)] font-medium mt-6">
          Last Updated: October 11, 2025
        </p>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-[var(--primary-border-color)] text-center">
          <p className="text-sm text-[var(--components-main-color)]">
            By using our service, you acknowledge that you have read and
            understood these Terms of Service.
          </p>
        </div>
      </div>
    </div>
  );
}
