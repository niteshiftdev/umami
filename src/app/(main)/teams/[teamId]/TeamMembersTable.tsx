import { DataColumn, DataTable, Row } from '@umami/react-zen';
import classNames from 'classnames';
import { DateDistance } from '@/components/common/DateDistance';
import { useMessages } from '@/components/hooks';
import { ROLES } from '@/lib/constants';
import { TeamMemberEditButton } from './TeamMemberEditButton';
import { TeamMemberRemoveButton } from './TeamMemberRemoveButton';
import styles from './TeamMembersTable.module.css';

export function TeamMembersTable({
  data = [],
  teamId,
  allowEdit = false,
}: {
  data: any[];
  teamId: string;
  allowEdit: boolean;
}) {
  const { formatMessage, labels } = useMessages();

  const roleLabels: Record<string, string> = {
    [ROLES.teamOwner]: formatMessage(labels.owner),
    [ROLES.teamManager]: formatMessage(labels.manager),
    [ROLES.teamMember]: formatMessage(labels.member),
    [ROLES.teamViewOnly]: formatMessage(labels.viewOnly),
    owner: formatMessage(labels.owner),
    manager: formatMessage(labels.manager),
    member: formatMessage(labels.member),
    'view-only': formatMessage(labels.viewOnly),
  };

  const roleBadges: Record<string, string> = {
    [ROLES.teamOwner]: styles.owner,
    [ROLES.teamManager]: styles.manager,
    [ROLES.teamMember]: styles.member,
    [ROLES.teamViewOnly]: styles.viewOnly,
    owner: styles.owner,
    manager: styles.manager,
    member: styles.member,
    'view-only': styles.viewOnly,
  };

  return (
    <DataTable data={data}>
      <DataColumn id="username" label={formatMessage(labels.username)}>
        {(row: any) => row?.user?.username}
      </DataColumn>
      <DataColumn id="role" label={formatMessage(labels.role)}>
        {(row: any) => {
          const roleClass = roleBadges[row?.role] || styles.viewOnly;
          const roleLabel = roleLabels[row?.role] || row?.role;

          return <span className={classNames(styles.badge, roleClass)}>{roleLabel}</span>;
        }}
      </DataColumn>
      <DataColumn id="joined" label={formatMessage(labels.joined)}>
        {(row: any) => <DateDistance date={new Date(row?.createdAt)} />}
      </DataColumn>
      {allowEdit && (
        <DataColumn id="action" align="end">
          {(row: any) => {
            if (row?.role === ROLES.teamOwner) {
              return null;
            }

            return (
              <Row alignItems="center" maxHeight="20px">
                <TeamMemberEditButton teamId={teamId} userId={row?.user?.id} role={row?.role} />
                <TeamMemberRemoveButton
                  teamId={teamId}
                  userId={row?.user?.id}
                  userName={row?.user?.username}
                />
              </Row>
            );
          }}
        </DataColumn>
      )}
    </DataTable>
  );
}
