import BodyStack from "./body-stack";
import Button from "./button";
import EnrolledBy from "./enrolled-by";
import PatientProfileCard from "./patient-profile-card";
import TitleStack from "./title-stack";

export interface ProgramSummaryPatient {
  name: string;
  gender: string;
  age: string;
  address: string;
  /** Profile photo URL. Without one, the avatar shows initials. */
  photo?: string;
}

export interface ProgramSummaryAction {
  label: string;
  onClick: () => void;
  /** Text colour. A destructive action sits on the left, the others on the right. */
  type?: "primary" | "secondary" | "destructive";
}

interface Props {
  /** Program name. */
  title: string;
  /** One line about the program. */
  summary?: string;
  /** When the patient was enrolled, as text, e.g. "19 May, 2026". */
  enrolledDate: string;
  enrolledLabel?: string;
  /** Who enrolled the patient. */
  worker?: string;
  workerLabel?: string;
  patient: ProgramSummaryPatient;
  /** Called when the patient is selected, e.g. to open their dashboard. */
  onPatientClick?: () => void;
  /** Buttons at the bottom. Without any, the row is hidden. */
  actions?: ProgramSummaryAction[];
}

const buttonVariants = {
  primary: "ghost-primary",
  secondary: "ghost",
  destructive: "ghost-destructive",
} as const;

const ProgramSummaryCard = (props: Props) => {
  /* Extract properties */
  const {
    title,
    summary,
    enrolledDate,
    enrolledLabel = "Enrolled",
    worker,
    workerLabel = "By",
    patient,
    onPatientClick,
    actions = [],
  } = props;

  /* Business logic */
  const groups = [
    actions.filter((action) => action.type === "destructive"),
    actions.filter((action) => action.type !== "destructive"),
  ];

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

        <div className="flex flex-col gap-1">
          <TitleStack title={title} size="lg" as="h3" />
          {summary && <BodyStack type="secondary">{summary}</BodyStack>}
        </div>

        <div className="relative">
          {onPatientClick && (
            <button
              type="button"
              aria-label={patient.name}
              onClick={onPatientClick}
              className="absolute inset-0 cursor-pointer rounded-lg transition-colors hover:bg-(--accent) focus-visible:outline-2 focus-visible:outline-(--ring) active:bg-(--bg-state-pressed)"
            />
          )}
          {/* Clicks go through to the button behind. */}
          <div className={onPatientClick ? "pointer-events-none relative" : ""}>
            <PatientProfileCard variant="mini" {...patient} />
          </div>
        </div>

        {actions.length > 0 && (
          <>
            <hr className="h-px w-full border-0 bg-(--border)" />
            <div className="flex flex-wrap items-center justify-between py-1">
              {groups.map((group, index) => (
                <div key={index} className="flex items-center gap-2">
                  {group.map((action) => (
                    <Button
                      key={action.label}
                      label={action.label}
                      variant={buttonVariants[action.type ?? "secondary"]}
                      onClick={action.onClick}
                    />
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </article>
    </>
  );
};

export default ProgramSummaryCard;
