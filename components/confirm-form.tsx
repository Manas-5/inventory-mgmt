"use client";

import type { FormHTMLAttributes, ReactNode } from "react";

type ConfirmFormProps = Omit<FormHTMLAttributes<HTMLFormElement>, "onSubmit"> & {
  message: string;
  children: ReactNode;
};

export default function ConfirmForm({
  message,
  children,
  ...formProps
}: ConfirmFormProps) {
  return (
    <form
      {...formProps}
      onSubmit={(e) => {
        if (!window.confirm(message)) {
          e.preventDefault();
        }
      }}
    >
      {children}
    </form>
  );
}
