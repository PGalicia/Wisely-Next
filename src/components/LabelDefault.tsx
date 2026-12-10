interface LabelDefaultProps {
  id: string;
  name: string;
  isRequired?: boolean
}

export default function LabelDefault({ id, name, isRequired = false }: LabelDefaultProps) {
  return (
    <label htmlFor={id} className="block mb-1 font-medium">
      {name}
      {isRequired && <><span aria-hidden="true" className="text-danger"> *</span><span className="sr-only"> (required)</span></>}
    </label>
  );
}
