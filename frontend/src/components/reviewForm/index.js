import { Button, Form } from "react-bootstrap";

const ReviewForm = ({
  onSubmit,
  revText,
  label,
  defaultValue,
  disabled = false,
}) => {
  return (
    <Form onSubmit={onSubmit}>
      <Form.Group className="mb-3" controlId="reviewBody">
        <Form.Label>{label}</Form.Label>
        <Form.Control
          ref={revText}
          as="textarea"
          rows={3}
          defaultValue={defaultValue}
          disabled={disabled}
          required
        />
      </Form.Group>
      <Button variant="outline-info" type="submit" disabled={disabled}>
        {disabled ? "Posting…" : "Submit"}
      </Button>
    </Form>
  );
};

export default ReviewForm;
