import { AlertTriangle, CircleCheck, CircleX, Info } from "lucide-react";
import Toast from "@/components/kai/toast";

export default function ToastExample() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Toast type="neutral" icon={<Info />} message="Text message for the toast" />
      <Toast type="success" icon={<CircleCheck />} message="Text message for the toast" />
      <Toast type="warning" icon={<AlertTriangle />} message="Text message for the toast" />
      <Toast type="danger" icon={<CircleX />} message="Text message for the toast" />
    </div>
  );
}
