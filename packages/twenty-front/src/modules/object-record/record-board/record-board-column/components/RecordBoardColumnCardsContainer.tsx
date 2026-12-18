import { styled } from '@linaria/react';
import { Fragment } from 'react';
import { themeCssVariables } from 'twenty-ui/theme';

import { RecordBoardColumnNewRecordButton } from '@/object-record/record-board/record-board-column/components/RecordBoardColumnNewRecordButton';
import { RecordBoardColumnLoadingSkeletonCards } from '@/object-record/record-board/record-board-column/components/RecordBoardColumnLoadingSkeletonCards';
import { recordBoardShouldFetchMoreInColumnComponentFamilyState } from '@/object-record/record-board/states/recordBoardShouldFetchMoreInColumnComponentFamilyState';
import { recordIndexRecordIdsByGroupComponentFamilyState } from '@/object-record/record-index/states/recordIndexRecordIdsByGroupComponentFamilyState';
import { useAtomComponentFamilyStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentFamilyStateValue';
import { DragDropItemDropTarget } from '@/ui/utilities/drag-and-drop/components/DragDropItemDropTarget';
import { RecordBoardCardContextProvider } from '@/object-record/record-board/record-board-card/components/RecordBoardCardContextProvider';

const StyledColumnCardsContainer = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
`;

const StyledNewButtonContainer = styled.div`
  padding-bottom: ${themeCssVariables.spacing[4]};

  &[data-empty='true'] {
    align-items: center;
    border: 2px dashed ${themeCssVariables.grayScale.gray6};
    border-radius: 16px;
    box-sizing: border-box;
    display: flex;
    height: 64px;
    justify-content: center;
    padding-bottom: 0;

    & > button {
      align-self: center;
    }
  }
`;

type RecordBoardColumnCardsContainerProps = {
  recordBoardColumnId: string;
};

export const RecordBoardColumnCardsContainer = ({
  recordBoardColumnId,
}: RecordBoardColumnCardsContainerProps) => {
  const recordIndexRecordIdsByGroup = useAtomComponentFamilyStateValue(
    recordIndexRecordIdsByGroupComponentFamilyState,
    recordBoardColumnId,
  );

  const recordBoardShouldFetchMoreInColumn = useAtomComponentFamilyStateValue(
    recordBoardShouldFetchMoreInColumnComponentFamilyState,
    recordBoardColumnId,
  );

  return (
    <StyledColumnCardsContainer data-replay-ignore-mutations="true">
      {recordIndexRecordIdsByGroup.map((recordId, index) => (
        <Fragment key={recordId}>
          <DragDropItemDropTarget
            index={index}
            droppableId={recordBoardColumnId}
            orientation="horizontal"
            compact
          />
          <RecordBoardCardContextProvider
            recordId={recordId}
            rowIndex={index}
            group={recordBoardColumnId}
          />
        </Fragment>
      ))}
      {recordBoardShouldFetchMoreInColumn ? (
        <RecordBoardColumnLoadingSkeletonCards />
      ) : null}
      <DragDropItemDropTarget
        index={recordIndexRecordIdsByGroup.length}
        droppableId={recordBoardColumnId}
        orientation="horizontal"
        compact
      />
      <StyledNewButtonContainer
        data-empty={
          recordIndexRecordIdsByGroup.length === 0 &&
          !recordBoardShouldFetchMoreInColumn
        }
      >
        <RecordBoardColumnNewRecordButton />
      </StyledNewButtonContainer>
    </StyledColumnCardsContainer>
  );
};
