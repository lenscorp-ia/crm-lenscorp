import { useRecordChipData } from '@/object-record/hooks/useRecordChipData';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { Avatar } from 'twenty-ui/primitives/data-display';
import { getAbsoluteImageUrl } from '~/utils/image/getAbsoluteImageUrl';

type RecordBoardCardAvatarProps = {
  objectNameSingular: string;
  record: ObjectRecord;
};

export const RecordBoardCardAvatar = ({
  objectNameSingular,
  record,
}: RecordBoardCardAvatarProps) => {
  const { recordChipData } = useRecordChipData({
    objectNameSingular,
    record,
  });

  return (
    <Avatar
      name={recordChipData.name}
      colorSeed={record.id}
      src={getAbsoluteImageUrl(recordChipData.avatarUrl ?? '')}
      size="xl"
      shape="circle"
    />
  );
};
