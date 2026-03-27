"use client";

import React from "react";

interface InputFieldProps {
  label?: string;
  placeholder: string;
  type?: string;
  large?: boolean;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  value?: string;
}

export default function InputField({
  label,
  placeholder,
  type = "text",
  large = false,
  onChange,
  value,
}: InputFieldProps) {
  const baseClassName =
    "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

  if (large) {
    return (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
        <textarea
          placeholder={placeholder}
          onChange={onChange}
          value={value}
          className={`${baseClassName} h-32 resize-y`}
        />
      </div>
    );
  }

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        onChange={onChange}
        value={value}
        className={baseClassName}
      />
    </div>
  );
}
