import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { currentWorkspaceState } from '@/auth/states/currentWorkspaceState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { getWorkspaceAvatarColorSeed } from '@/workspace/utils/getWorkspaceAvatarColorSeed';
import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';
import { Avatar } from 'twenty-ui/primitives/data-display';
import { MOBILE_VIEWPORT, themeCssVariables } from 'twenty-ui/theme';

const StyledWorkspaceName = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  font-size: ${themeCssVariables.font.size.md};
  gap: ${themeCssVariables.spacing[1]};
  white-space: nowrap;

  @media (max-width: ${MOBILE_VIEWPORT}px) {
    display: none;
  }
`;

const StyledUserContainer = styled.div`
  align-items: center;
  display: flex;
  flex: 0 0 auto;
  gap: ${themeCssVariables.spacing[2]};
  margin-left: ${themeCssVariables.spacing[2]};

  @media (max-width: ${MOBILE_VIEWPORT}px) {
    display: none;
  }
`;

const StyledUserName = styled.span`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.md};
  font-weight: ${themeCssVariables.font.weight.medium};
  white-space: nowrap;
`;

export const PageHeaderWorkspaceName = () => {
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);

  if (!isDefined(currentWorkspace?.displayName)) {
    return null;
  }

  return (
    <StyledWorkspaceName>
      <span>{currentWorkspace?.displayName}</span>
      <span>/</span>
    </StyledWorkspaceName>
  );
};

export const PageHeaderCurrentUser = () => {
  const currentWorkspace = useAtomStateValue(currentWorkspaceState);
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);

  const userFullName = [
    currentWorkspaceMember?.name?.firstName,
    currentWorkspaceMember?.name?.lastName,
  ]
    .filter(isDefined)
    .join(' ')
    .trim();

  if (userFullName === '') {
    return null;
  }

  return (
    <StyledUserContainer>
      <StyledUserName>{userFullName}</StyledUserName>
      <Avatar
        name={userFullName}
        colorSeed={getWorkspaceAvatarColorSeed(currentWorkspace?.displayName)}
        size="md"
      />
    </StyledUserContainer>
  );
};
