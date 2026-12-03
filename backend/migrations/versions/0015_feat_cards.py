"""feat cards (Sprint 31)

Revision ID: 0015
Revises: 0014
Create Date: 2026-11-29 18:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.persistence.database  # noqa: F401  (tipo UtcDateTime en migraciones generadas)


revision: str = '0015'
down_revision: Union[str, Sequence[str], None] = '0014'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'feat_card',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('code', sa.String(length=20), nullable=False),
        sa.Column('earned_at', app.persistence.database.UtcDateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['user_account.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('user_id', 'code', name='uq_feat_card'),
    )
    with op.batch_alter_table('feat_card', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_feat_card_user_id'), ['user_id'], unique=False)


def downgrade() -> None:
    with op.batch_alter_table('feat_card', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_feat_card_user_id'))
    op.drop_table('feat_card')
