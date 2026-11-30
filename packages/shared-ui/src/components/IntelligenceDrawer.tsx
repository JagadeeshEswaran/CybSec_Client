import React, { useEffect, useRef } from "react";
import type { JSX } from "react";
import { createPortal } from "react-dom";
import "./drawer.css";

export interface IntelligenceDrawerProps {
	children: React.ReactNode;
	isOpen?: boolean;
	onClose?: () => void;
}

export function IntelligenceDrawer({
	children,
	isOpen = false,
	onClose,
}: IntelligenceDrawerProps): JSX.Element | null {
	const drawerRef = useRef<HTMLDivElement>(null);
	const [open, setOpen] = React.useState(isOpen);

	useEffect(() => {
		setOpen(isOpen);
	}, [isOpen]);

	// Close on escape key
	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setOpen(false);
				onClose?.();
			}
		};
		document.addEventListener("keydown", handleKey);
		return () => document.removeEventListener("keydown", handleKey);
	}, [onClose]);

	// Close on overlay click
	const handleOverlayClick = () => {
		setOpen(false);
		onClose?.();
	};

	const handleEscape = (event: { preventDefault: () => void }) => {
		event.preventDefault();
		setOpen(false);
		onClose?.();
	};

	return createPortal(
		<div
			className={`threatview-drawer ${open ? "threatview-drawer--open" : "threatview-drawer--closed"}`}
			ref={drawerRef}
			onClick={handleOverlayClick}
			role="dialog"
			aria-modal="true"
			aria-label="Intelligence Drawer"
		>
			<div className="threatview-drawer__overlay" onClick={handleOverlayClick} />
			<div
				className="threatview-drawer__panel"
				onClick={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.key === "Escape" && handleEscape(e)}
			>
				<button
					className="threatview-drawer__close"
					onClick={() => {
						setOpen(false);
						onClose?.();
					}}
					aria-label="Close drawer"
				>
					×
				</button>
				<div className="threatview-drawer__content">{children}</div>
			</div>
		</div>,
		document.body
	);
}
