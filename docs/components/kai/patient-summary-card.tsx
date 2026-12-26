import Button from "./button";
import EnrolledBy from "./enrolled-by";
import PatientProfileCard from "./patient-profile-card";

export interface PatientSummaryPatient {
  name: string;
  gender: string;
  age: string;
  location: string;
  /** Profile photo URL. Without one, the avatar shows initials. */
  photo?: string;
}

export interface PatientSummaryAction {
  label: string;
  onClick: () => void;
  /** Text colour. */
  type?: "primary" | "secondary" | "destructive";
}

interface Props {
  /** When the patient was enrolled, as text, e.g. "19 May, 2026". */
  enrolledDate: string;
  enrolledLabel?: string;
  /** Who enrolled the patient. */
  worker?: string;
  workerLabel?: string;
  patient: PatientSummaryPatient;
  locationLabel?: string;
  /** Buttons at the bottom. Without any, the row is hidden. */
  actions?: PatientSummaryAction[];
}

const buttonVariants = {
  primary: "ghost-primary",
  secondary: "ghost",
  destructive: "ghost-destructive",
} as const;

const PatientSummaryCard = (props: Props) => {
  /* Extract properties */
  const {
    enrolledDate,
    enrolledLabel = "Enrolled",
    worker,
    workerLabel = "By",
    patient,
    locationLabel = "Location",
    actions = [],
  } = props;

  return (
    <>
      <article
        className={`flex w-full flex-col gap-4 rounded-lg bg-(--card) px-4 pt-4 ring-1 ring-(--border) ring-inset ${
          actions.length > 0 ? "pb-2" : "pb-4"
        }`}
      >
        <EnrolledBy
          date={enrolledDate}
          dateLabel={enrolledLabel}
          worker={worker}
          workerLabel={workerLabel}
        />

        <PatientProfileCard
          variant="isolated"
          locationLabel={locationLabel}
          {...patient}
        />

        {actions.length > 0 && (
          <>
            <hr className="h-px w-full border-0 bg-(--border)" />
            <div className="flex flex-wrap items-center justify-end gap-x-4 py-1">
              {actions.map((action) => (
                <Button
                  key={action.label}
                  label={action.label}
                  variant={buttonVariants[action.type ?? "secondary"]}
                  onClick={action.onClick}
                />
              ))}
            </div>
          </>
        )}
      </article>
    </>
  );
};

export default PatientSummaryCard;
