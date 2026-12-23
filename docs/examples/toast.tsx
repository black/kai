import type { ComponentProps } from "react";
import {
  Cancel,
  CheckCircle,
  CloseSmall,
  Info,
  Warning,
} from "@nine-thirty-five/material-symbols-react/outlined/300";
import Toast from "@/components/kai/toast";

const icons = {
  neutral: <Info />,
  success: <CheckCircle />,
  warning: <Warning />,
  danger: <Cancel />,
};

export default function ToastExample(
  props: Partial<ComponentProps<typeof Toast>>,
) {
  const { type = "neutral", ...rest } = props;
  return (
    <Toast
      type={type}
      icon={icons[type]}
      closeIcon={<CloseSmall />}
      message="Text message for the toast"
      {...rest}
    />
  );
}
