import mongoose from 'mongoose';

const BLOCKED_OPS = ['updateOne', 'findOneAndUpdate', 'updateMany', 'deleteOne', 'deleteMany', 'findOneAndDelete', 'findByIdAndUpdate', 'findByIdAndDelete'];

const auditLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorRole: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    entityType: {
      type: String,
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    // Disable the default updatedAt — audit logs are insert-only
    timestamps: false,
  }
);

// Schema-level pre-hooks blocking all mutation/deletion operations
BLOCKED_OPS.forEach((op) => {
  auditLogSchema.pre(op, function () {
    throw new Error(
      `AuditLog is immutable. Operation '${op}' is not permitted on audit log records.`
    );
  });
});

// Efficient querying by entity
auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;
