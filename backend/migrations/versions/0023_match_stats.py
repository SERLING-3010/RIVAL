"""match stats

Revision ID: 0023
Revises: 0022
Create Date: 2026-12-02 10:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.persistence.database  # noqa: F401  (tipo UtcDateTime en migraciones generadas)


# revision identifiers, used by Alembic.
revision: str = '0023'
down_revision: Union[str, Sequence[str], None] = '0022'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table('stat_claim',
    sa.Column('id', sa.Integer(), nullable=False),
    sa.Column('contract_id', sa.Integer(), nullable=False),
    sa.Column('team_id', sa.Integer(), nullable=False),
    sa.Column('user_id', sa.Integer(), nullable=False),
    sa.Column('stat', sa.String(length=15), nullable=False),
    sa.Column('amount', sa.Integer(), nullable=False),
    sa.Column('status', sa.String(length=12), nullable=False),
    sa.Column('claimed_by', sa.Integer(), nullable=False),
    sa.Column('claimed_at', app.persistence.database.UtcDateTime(timezone=True), nullable=False),
    sa.Column('decided_by', sa.Integer(), nullable=True),
    sa.Column('decided_at', app.persistence.database.UtcDateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['claimed_by'], ['user_account.id'], ),
    sa.ForeignKeyConstraint(['contract_id'], ['match_contract.id'], ),
    sa.ForeignKeyConstraint(['decided_by'], ['user_account.id'], ),
    sa.ForeignKeyConstraint(['team_id'], ['team.id'], ),
    sa.ForeignKeyConstraint(['user_id'], ['user_account.id'], ),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_stat_claim_contract_id'), 'stat_claim', ['contract_id'], unique=False)
    op.create_index(op.f('ix_stat_claim_status'), 'stat_claim', ['status'], unique=False)
    op.create_index(op.f('ix_stat_claim_user_id'), 'stat_claim', ['user_id'], unique=False)
    op.add_column('match_appearance', sa.Column('goalkeeper', sa.Boolean(), server_default=sa.false(), nullable=False))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('match_appearance', 'goalkeeper')
    op.drop_index(op.f('ix_stat_claim_user_id'), table_name='stat_claim')
    op.drop_index(op.f('ix_stat_claim_status'), table_name='stat_claim')
    op.drop_index(op.f('ix_stat_claim_contract_id'), table_name='stat_claim')
    op.drop_table('stat_claim')
