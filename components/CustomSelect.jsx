import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/solid";

const CustomSelect = ({ value, onChange, options = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);

  // Use useCallback to ensure the function has access to current state
  const handleClickOutside = useCallback((event) => {
    if (selectRef.current && !selectRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  }, []); // No dependencies needed since we're only setting to false

  // Handle clicking outside to close dropdown
  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, handleClickOutside]); // Add isOpen as dependency

  // Handle option selection with event prevention
  const handleSelect = (optionValue) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  // Toggle dropdown with event prevention
  const toggleDropdown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  };

  // Handle option click with event prevention
  const handleOptionClick = (e, optionValue) => {
    e.preventDefault();
    e.stopPropagation();
    handleSelect(optionValue);
  };

  // Find selected option label
  const selectedOption = options.find((option) => option.value === value);
  const selectedLabel = selectedOption
    ? selectedOption.label
    : "Select an option";

  // Reset dropdown when component unmounts or value changes externally
  useEffect(() => {
    setIsOpen(false);
  }, [value]);

  return (
    <div className="relative w-full" ref={selectRef}>
      {/* Select Button */}
      <button
        type="button"
        onClick={toggleDropdown}
        className="w-full bg-transparent hover:bg-transparent/10 text-[var(--contrast-color)] px-4 py-2 rounded-lg border border-[var(--modal-border)] cursor-pointer focus:outline-none focus:ring-0 flex items-center justify-between"
      >
        <span>{selectedLabel}</span>
        <ChevronDownIcon
          className={`w-5 h-5 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[var(--modal-secondary-bg)] border border-[var(--modal-border)] hover:border-[var(--modal-option-hover)] rounded-lg shadow-lg z-50 overflow-hidden">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={(e) => handleOptionClick(e, option.value)}
              className={`w-full px-4 py-2 text-left text-[var(--contrast-color)] hover:bg-[var(--modal-border)] transition-colors duration-150 cursor-pointer ${
                value === option.value ? "bg-[var(--modal-option-hover)]" : ""
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
