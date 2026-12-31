import EnrolledBy from "./enrolled-by";
import PatientProfileCard from "./patient-profile-card";
import TextButton from "./text-button";

export interface PatientSummaryPatient {
  name: string;
  gender: string;
  age: string;
  location: string;
  /** Profile photo URL. Without one, the avatar shows initials. */
  photo?: string;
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
  onVoid: () => void;
  onEdit: () => void;
}

const PatientSummaryCard = (props: Props) => {
  /* Extract properties */
  const {
    enrolledDate,
    enrolledLabel = "Enrolled",
    worker,
    workerLabel = "By",
    patient,
    locationLabel = "Location",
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

        <PatientProfileCard
          variant="isolated"
          locationLabel={locationLabel}
          {...patient}
        />

        <div className="flex justify-end gap-4 border-t border-(--border) pt-3">
          <TextButton label="Void" type="primary" onClick={onVoid} />
          <TextButton label="Edit" type="secondary" onClick={onEdit} />
        </div>
      </article>
    </>
  );
};

export default PatientSummaryCard;

// @kai/patient-summary-card 2.0.1
