"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Shield,
  FileText,
  Users,
  Database,
  AlertTriangle,
  Scale,
} from "lucide-react";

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

  const sections = [
    {
      id: "introduction",
      title: "1. Introduction",
      icon: <FileText className="w-5 h-5" />,
      content:
        "By using [Your SaaS Name] you confirm your acceptance of, and agree to be bound by these terms and conditions. ",
    },
    {
      id: "agreement",
      title: "2. Agreement to Terms and Conditions",
      icon: <Scale className="w-5 h-5" />,
      content:
        "This Agreement takes effect on the date on which you first use the [Your SaaS Name] application. By accessing or using our service, you acknowledge that you have read, understood, and agree to be bound by these terms.",
    },
    {
      id: "license",
      title: "3. License",
      icon: <Shield className="w-5 h-5" />,
      content:
        "You are granted a non-exclusive, non-transferable, limited license to use the [Your SaaS Name] software and services solely for your business purposes. You may not copy, distribute, sell, or lease any part of the software. This license is revocable and may be terminated at any time for violation of these terms.",
    },
    {
      id: "data-handling",
      title: "4. Data Handling",
      icon: <Database className="w-5 h-5" />,
      content:
        "We do not sell, rent, or trade your data to any third parties. While we take reasonable measures to protect your information using industry-standard security practices, you acknowledge that no system is completely secure. By using the service, you agree that we are not liable for any data leaks, breaches, or unauthorized access beyond our reasonable control.",
    },
    {
      id: "user-responsibilities",
      title: "5. User Responsibilities",
      icon: <Users className="w-5 h-5" />,
      content:
        "You are responsible for any content or data you upload to the Service. You agree not to use the Service for unlawful activities or in ways that could harm the Service or other users. This includes but is not limited to: uploading malicious content, attempting to breach security measures, or violating intellectual property rights.",
    },
    {
      id: "availability",
      title: "6. Availability and Support",
      icon: <AlertTriangle className="w-5 h-5" />,
      content:
        "We aim to keep the Service available and functional but do not guarantee uninterrupted or error-free operation. We may modify, suspend, or discontinue parts of the Service at any time without notice. We will make reasonable efforts to provide advance notice of planned maintenance when possible.",
    },
    {
      id: "liability",
      title: "7. Limitation of Liability",
      icon: <Shield className="w-5 h-5" />,
      content:
        "We do not guarantee that the Service will always be available, uninterrupted, or error-free, and minor issues such as visual misalignments, hosting interruptions, or other non-critical errors shall not be considered grounds for liability. The Service is provided “as is” without warranties of any kind. To the maximum extent permitted by law, we are not liable for any damages, losses, or interruptions resulting from your use of the Service, except in cases where the Service directly causes critical damages. In such cases, our maximum liability shall be limited to the fees you have paid to us for the Service in the preceding one (1) month.",
    },
    {
      id: "termination",
      title: "8. Termination",
      icon: <AlertTriangle className="w-5 h-5" />,
      content:
        "We reserve the right to suspend or terminate your access to the Service if you violate these Terms or engage in harmful activities. You may terminate your account at any time by contacting our support team. Upon termination, your right to use the Service will cease immediately.",
    },
    {
      id: "changes",
      title: "9. Changes to the Terms",
      icon: <FileText className="w-5 h-5" />,
      content:
        "We may update these Terms from time to time to reflect changes in our practices or for legal, regulatory, or operational reasons. Continued use of the Service after changes are posted constitutes acceptance of the updated Terms. We will notify users of significant changes via email or through the Service interface.",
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
                <div className="p-2 rounded-lg bg-[var(--secondary-bg)] group-hover:bg-blue-500/10 transition-colors duration-300 flex-shrink-0">
                  <div className="text-[var(--components-main-color)] group-hover:text-blue-500 transition-colors duration-300">
                    {section.icon}
                  </div>
                </div>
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
          Last Updated: January 15, 2025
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
