import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { OverlayTrigger, Tooltip } from "react-bootstrap";
import { useMessageActions } from "../toaster/MessageHooks";
import {
  OathChipPresenter,
  OathChipView,
} from "../../presenter/authentication/OathChipPresenter";
import { useRef } from "react";

interface Props {
  presenterFactory: (view: OathChipView) => OathChipPresenter;
}

const OathChips = (props: Props) => {
  const { displayInfoMessage } = useMessageActions();

  const view: OathChipView = {
    displayInfoMessage: (
      message: string,
      duration = 3000,
      classes = "text-white bg-primary"
    ) => {
      displayInfoMessage(message, duration, classes);
    },
  };
  const presenterRef = useRef<OathChipPresenter | null>(null);
  if (!presenterRef.current) {
    presenterRef.current = props.presenterFactory(view);
  }

  return (
    <div className="text-center mb-3">
      {[
        {
          icon: ["fab", "google"],
          onClick: () => presenterRef.current!.onClickProvider("Google"),
          tooltip: "Google",
        },
        {
          icon: ["fab", "facebook"],
          onClick: () => presenterRef.current!.onClickProvider("Facebook"),
          tooltip: "Facebook",
        },
        {
          icon: ["fab", "twitter"],
          onClick: () => presenterRef.current!.onClickProvider("Twitter"),
          tooltip: "Twitter",
        },
        {
          icon: ["fab", "linkedin"],
          onClick: () => presenterRef.current!.onClickProvider("LinkedIn"),
          tooltip: "LinkedIn",
        },
        {
          icon: ["fab", "github"],
          onClick: () => presenterRef.current!.onClickProvider("GitHub"),
          tooltip: "GitHub",
        },
      ].map(({ icon, onClick, tooltip }, i) => (
        <button
          key={i}
          type="button"
          className="btn btn-link btn-floating mx-1"
          onClick={onClick}
        >
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip id={`${tooltip}Tooltip`}>{tooltip}</Tooltip>}
          >
            <FontAwesomeIcon icon={icon as any} />
          </OverlayTrigger>
        </button>
      ))}
    </div>
  );
};

export default OathChips;
