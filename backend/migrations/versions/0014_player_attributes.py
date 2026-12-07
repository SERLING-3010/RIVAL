"""player attributes: random teammate ratings and baselines (Sprint 30)

Revision ID: 0014
Revises: 0013
Create Date: 2026-11-29 12:00:00

Quien ya tenía partidos arranca en la media que tenía: se guarda desde cuándo cuentan los partidos nuevos.
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

import app.persistence.database  # noqa: F401  (tipo UtcDateTime en migraciones generadas)


revision: str = '0014'
down_revision: Union[str, Sequence[str], None] = '0013'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'attribute_rating',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('contract_id', sa.Integer(), nullable=False),
        sa.Column('team_id', sa.Integer(), nullable=False),
        sa.Column('rater_id', sa.Integer(), nullable=False),
        sa.Column('rated_id', sa.Integer(), nullable=False),
        sa.Column('assigned_at', app.persistence.database.UtcDateTime(timezone=True), nullable=False),
        sa.Column('rated_at', app.persistence.database.UtcDateTime(timezone=True), nullable=True),
        *[sa.Column(f's{i}', sa.Integer(), nullable=True) for i in range(1, 7)],
        sa.ForeignKeyConstraint(['contract_id'], ['match_contract.id']),
        sa.ForeignKeyConstraint(['team_id'], ['team.id']),
        sa.ForeignKeyConstraint(['rater_id'], ['user_account.id']),
        sa.ForeignKeyConstraint(['rated_id'], ['user_account.id']),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('contract_id', 'rater_id', name='uq_attribute_rating_rater'),
    )
    with op.batch_alter_table('attribute_rating', schema=None) as batch_op:
        batch_op.create_index(batch_op.f('ix_attribute_rating_contract_id'), ['contract_id'], unique=False)
        batch_op.create_index(batch_op.f('ix_attribute_rating_rated_id'), ['rated_id'], unique=False)
    op.create_table(
        'attribute_baseline',
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('since', app.persistence.database.UtcDateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['user_account.id']),
        sa.PrimaryKeyConstraint('user_id'),
    )
    op.execute("INSERT INTO attribute_baseline (user_id, since) "
               "SELECT DISTINCT user_id, CURRENT_TIMESTAMP FROM match_appearance")


def downgrade() -> None:
    op.drop_table('attribute_baseline')
    with op.batch_alter_table('attribute_rating', schema=None) as batch_op:
        batch_op.drop_index(batch_op.f('ix_attribute_rating_rated_id'))
        batch_op.drop_index(batch_op.f('ix_attribute_rating_contract_id'))
    op.drop_table('attribute_rating')
