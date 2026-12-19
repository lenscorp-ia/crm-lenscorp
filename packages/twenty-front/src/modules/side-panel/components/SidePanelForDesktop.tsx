import { isResizablePanelDraggingState } from '@/ui/layout/resizable-panel/states/isResizablePanelDraggingState';
import { SidePanelAskAiHandoffEffect } from '@/side-panel/components/SidePanelAskAiHandoffEffect';
import { SidePanelRouter } from '@/side-panel/components/SidePanelRouter';
import { SidePanelWidthEffect } from '@/side-panel/components/SidePanelWidthEffect';
import { SIDE_PANEL_CLICK_OUTSIDE_ID } from '@/side-panel/constants/SidePanelClickOutsideId';
import { SIDE_PANEL_CONSTRAINTS } from '@/side-panel/constants/SidePanelConstraints';
import { useCurrentSidePanelRoutedPath } from '@/side-panel/routing/hooks/useCurrentSidePanelRoutedPath';
import { getRecordShowParamsFromPath } from '@/side-panel/routing/utils/getRecordShowParamsFromPath';
import { useSidePanelCloseAnimationCompleteCleanup } from '@/side-panel/hooks/useSidePanelCloseAnimationCompleteCleanup';
import { useSidePanelMenu } from '@/side-panel/hooks/useSidePanelMenu';
import { isSidePanelClosingState } from '@/side-panel/states/isSidePanelClosingState';
import { isSidePanelOpenedState } from '@/side-panel/states/isSidePanelOpenedState';
import {
  SIDE_PANEL_WIDTH_VAR,
  sidePanelWidthState,
} from '@/side-panel/states/sidePanelWidthState';
import { DialogContainerContext } from '@/ui/layout/dialog/contexts/DialogContainerContext';
import { RootStackingContextZIndices } from '@/ui/layout/constants/RootStackingContextZIndices';
import { NAVIGATION_DRAWER_WIDTH_VAR } from '@/ui/navigation/states/navigationDrawerWidthState';
import { PAGE_LAYOUT_LEFT_PANEL_CONTAINER_WIDTH } from '@/page-layout/constants/PageLayoutLeftPanelContainerWidth';
import { ResizeHandle } from 'twenty-ui/primitives/layout';
import { useLingui } from '@lingui/react/macro';
import { getUiZoom } from '@/ui/theme/utils/getUiZoom';
import { ParentClickOutsideIdContext } from '@/ui/utilities/pointer-event/contexts/ParentClickOutsideIdContext';
import { useAtomState } from '@/ui/utilities/state/jotai/hooks/useAtomState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useSetAtomState } from '@/ui/utilities/state/jotai/hooks/useSetAtomState';
import { styled } from '@linaria/react';
import { useReducedMotion } from 'framer-motion';
import { useStore } from 'jotai';
import { type AnimationEvent, useCallback, useState } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledSidePanelWrapper = styled.div<{
  isOpen: boolean;
  isResizing: boolean;
}>`
  flex-shrink: 0;
  min-width: 0;
  overflow: hidden;
  transition: ${({ isResizing }) =>
    isResizing
      ? 'none'
      : `width calc(${themeCssVariables.animation.duration.normal} * 1s)`};
  width: ${({ isOpen }) => (isOpen ? `var(${SIDE_PANEL_WIDTH_VAR})` : '0px')};

  @keyframes sidePanelShrinkFromFullWidth {
    from {
      width: 100%;
    }
  }

  &[data-shrink-from-full-width='true'] {
    animation: sidePanelShrinkFromFullWidth
      calc(${themeCssVariables.animation.duration.normal} * 1s);
  }

  @keyframes sidePanelRecordWindowIn {
    from {
      opacity: 0;
      transform: scale(0.98);
    }
  }

  &[data-record-window='true'] {
    animation: sidePanelRecordWindowIn
      calc(${themeCssVariables.animation.duration.normal} * 1s);
    border-radius: 24px;
    bottom: 12px;
    box-shadow: 0 24px 64px rgba(15, 21, 42, 0.24);
    left: calc(var(${NAVIGATION_DRAWER_WIDTH_VAR}) + 12px);
    position: fixed;
    right: 12px;
    top: 12px;
    transition: opacity
      calc(${themeCssVariables.animation.duration.normal} * 1s);
    width: auto;
    z-index: ${RootStackingContextZIndices.SidePanel};
  }

  &[data-record-window='true'][data-open='false'] {
    opacity: 0;
    pointer-events: none;
  }

  &[data-record-window='true'] > aside {
    border-left: none;
    width: 100%;
  }

  &[data-record-window='true'] [data-side-panel-top-bar] {
    background:
      linear-gradient(
          to right,
          transparent ${PAGE_LAYOUT_LEFT_PANEL_CONTAINER_WIDTH}px,
          ${themeCssVariables.border.color.medium}
            ${PAGE_LAYOUT_LEFT_PANEL_CONTAINER_WIDTH}px
        )
        bottom / 100% 1px no-repeat,
      linear-gradient(
        to right,
        ${themeCssVariables.grayScale.gray4}
          ${PAGE_LAYOUT_LEFT_PANEL_CONTAINER_WIDTH}px,
        ${themeCssVariables.background.primary}
          ${PAGE_LAYOUT_LEFT_PANEL_CONTAINER_WIDTH}px
      );
    border-bottom: none;
    height: 72px;
    padding: 0 ${themeCssVariables.spacing[4]} 0 20px;
  }

  &[data-record-window='true'] [data-side-panel-top-bar] h3 {
    font-size: 22px;
  }

  &[data-record-window='true'] [data-page-layout-left-panel] {
    --record-card-background-color: ${themeCssVariables.grayScale.gray4};

    border-right: none;
  }
`;

const StyledRecordWindowBackdrop = styled.div`
  background: rgba(15, 21, 42, 0.46);
  inset: 0;
  position: fixed;
  z-index: ${RootStackingContextZIndices.SidePanel};
`;

const StyledSidePanel = styled.aside<{ isShrinkingFromFullWidth: boolean }>`
  background: ${themeCssVariables.background.primary};
  border-left: 1px solid ${themeCssVariables.border.color.medium};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  position: relative;
  width: ${({ isShrinkingFromFullWidth }) =>
    isShrinkingFromFullWidth ? '100%' : `var(${SIDE_PANEL_WIDTH_VAR})`};
`;

const StyledModalContainer = styled.div`
  height: 100%;
  left: 0;
  pointer-events: none;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 1;
`;

export const SidePanelForDesktop = () => {
  const { t } = useLingui();
  const store = useStore();
  const isSidePanelOpened = useAtomStateValue(isSidePanelOpenedState);
  const [sidePanelWidth, setSidePanelWidth] = useAtomState(sidePanelWidthState);
  const { closeSidePanelMenu } = useSidePanelMenu();
  const { sidePanelCloseAnimationCompleteCleanup } =
    useSidePanelCloseAnimationCompleteCleanup();
  const shouldReduceMotion = useReducedMotion();
  const sidePanelRoutedPath = useCurrentSidePanelRoutedPath();
  const isRecordWindow =
    isDefined(sidePanelRoutedPath) &&
    isDefined(getRecordShowParamsFromPath(sidePanelRoutedPath));

  const [modalContainer, setModalContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const [isResizing, setIsResizing] = useState(false);
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const [shouldRenderContent, setShouldRenderContent] =
    useState(isSidePanelOpened);
  const [isShrinkingFromFullWidth, setIsShrinkingFromFullWidth] =
    useState(false);

  const handleContinueChatFromFullWidth = useCallback(() => {
    if (shouldReduceMotion === true) {
      return;
    }

    setIsShrinkingFromFullWidth(true);
  }, [shouldReduceMotion]);

  const setIsResizablePanelDragging = useSetAtomState(
    isResizablePanelDraggingState,
  );

  const shouldShowContent = isSidePanelOpened || shouldRenderContent;

  if (isSidePanelOpened && !shouldRenderContent) {
    setShouldRenderContent(true);
  }

  const handleTransitionEnd = () => {
    if (isSidePanelOpened) {
      return;
    }

    setShouldRenderContent(false);

    if (store.get(isSidePanelClosingState.atom)) {
      sidePanelCloseAnimationCompleteCleanup();
    }
  };

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    setIsShrinkingFromFullWidth(false);
    handleTransitionEnd();
  };

  const handleModalContainerRef = useCallback(
    (element: HTMLDivElement | null) => {
      setModalContainer(element);
    },
    [],
  );

  const handleWidthChange = useCallback(
    (width: number) => {
      setSidePanelWidth(width);
      setLiveWidth(null);
      setIsResizing(false);
      setIsResizablePanelDragging(false);
    },
    [setSidePanelWidth, setIsResizablePanelDragging],
  );

  const handleWidthPreview = (width: number) => {
    setLiveWidth(width);
    document.documentElement.style.setProperty(
      SIDE_PANEL_WIDTH_VAR,
      `${width}px`,
    );
  };

  const handleResizeEnd = () => {
    setLiveWidth(null);
    setIsResizing(false);
    setIsResizablePanelDragging(false);
  };

  const handleResizeStart = useCallback(() => {
    setIsResizing(true);
    setIsResizablePanelDragging(true);
  }, [setIsResizablePanelDragging]);

  const handleCollapse = useCallback(() => {
    closeSidePanelMenu();
    setLiveWidth(null);
    setIsResizing(false);
    setIsResizablePanelDragging(false);
  }, [closeSidePanelMenu, setIsResizablePanelDragging]);

  return (
    <>
      <SidePanelWidthEffect />
      <SidePanelAskAiHandoffEffect
        onContinueChatFromFullWidth={handleContinueChatFromFullWidth}
      />
      {isRecordWindow && isSidePanelOpened && (
        <StyledRecordWindowBackdrop onClick={closeSidePanelMenu} />
      )}
      {isSidePanelOpened && !isRecordWindow && (
        <ResizeHandle
          edge="left"
          min={SIDE_PANEL_CONSTRAINTS.min}
          max={SIDE_PANEL_CONSTRAINTS.max}
          value={liveWidth ?? sidePanelWidth}
          onValueChange={handleWidthPreview}
          onValueCommitted={handleWidthChange}
          onActivate={handleCollapse}
          placement="gap"
          aria-label={t`Resize side panel`}
          scale={getUiZoom}
          onResizeEnd={handleResizeEnd}
          onResizeStart={handleResizeStart}
        />
      )}

      <StyledSidePanelWrapper
        isOpen={isSidePanelOpened}
        isResizing={isResizing}
        onTransitionEnd={handleTransitionEnd}
        onAnimationEnd={handleAnimationEnd}
        data-shrink-from-full-width={isShrinkingFromFullWidth}
        data-record-window={isRecordWindow}
        data-open={isSidePanelOpened}
        data-side-panel=""
        data-click-outside-id={SIDE_PANEL_CLICK_OUTSIDE_ID}
      >
        <StyledSidePanel isShrinkingFromFullWidth={isShrinkingFromFullWidth}>
          <StyledModalContainer ref={handleModalContainerRef} />
          <DialogContainerContext.Provider
            value={{ container: modalContainer }}
          >
            <ParentClickOutsideIdContext.Provider
              value={SIDE_PANEL_CLICK_OUTSIDE_ID}
            >
              {shouldShowContent && <SidePanelRouter />}
            </ParentClickOutsideIdContext.Provider>
          </DialogContainerContext.Provider>
        </StyledSidePanel>
      </StyledSidePanelWrapper>
    </>
  );
};
