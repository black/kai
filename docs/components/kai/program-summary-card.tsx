import BodyStack from "./body-stack";
import EnrolledBy from "./enrolled-by";
import PatientProfileCard from "./patient-profile-card";
import TitleStack from "./title-stack";
import TextButton from "./text-button";

export interface ProgramSummaryPatient {
  name: string;
  gender: string;
  age: string;
  address: string;
  /** Profile photo URL. Without one, the avatar shows initials. */
  photo?: string;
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
  onVoid: () => void;
  onEdit: () => void;
}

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
    onVoid,
    onEdit,
  } = props;

  return (
    <>
      <article className="flex w-full flex-col gap-4 rounded-lg bg-(--card) px-4 pt-4 pb-3 ring-1 ring-(--border) ring-inset">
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

        <div className="flex justify-end gap-4 border-t border-(--border) pt-3">
          <TextButton label="Void" type="primary" onClick={onVoid} />
          <TextButton label="Edit" type="secondary" onClick={onEdit} />
        </div>
      </article>
    </>
  );
};

export default ProgramSummaryCard;

// @kai/program-summary-card 2.0.1
