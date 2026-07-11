const { PrismaClient } = require('../lib/generated/prisma')
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3')

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || 'file:./dev.db' })
const prisma = new PrismaClient({ adapter })

async function clean() {
  console.log('Purging test EMR data from database...');
  try {
    const deletedBodyMarkers = await prisma.bodyChartMarker.deleteMany({});
    console.log(`- Deleted ${deletedBodyMarkers.count} body chart markers.`);

    const deletedFollowUps = await prisma.followUp.deleteMany({});
    console.log(`- Deleted ${deletedFollowUps.count} follow-up sessions.`);

    const deletedSessions = await prisma.session.deleteMany({});
    console.log(`- Deleted ${deletedSessions.count} general sessions.`);

    const deletedPackages = await prisma.package.deleteMany({});
    console.log(`- Deleted ${deletedPackages.count} care packages.`);

    const deletedPayments = await prisma.payment.deleteMany({});
    console.log(`- Deleted ${deletedPayments.count} payment logs.`);

    const deletedAssessments = await prisma.assessment.deleteMany({});
    console.log(`- Deleted ${deletedAssessments.count} initial clinical assessments.`);

    const deletedReportDownloads = await prisma.reportDownload.deleteMany({});
    console.log(`- Deleted ${deletedReportDownloads.count} PDF download tracking logs.`);

    const deletedNotifications = await prisma.notification.deleteMany({});
    console.log(`- Deleted ${deletedNotifications.count} sent notifications.`);

    const deletedBookings = await prisma.booking.deleteMany({});
    console.log(`- Deleted ${deletedBookings.count} queue bookings.`);

    const deletedPatients = await prisma.patient.deleteMany({});
    console.log(`- Deleted ${deletedPatients.count} registered patients.`);

    console.log('\nDatabase clinical tables purged successfully!');
  } catch (error) {
    console.error('Error during purge:', error);
  } finally {
    await prisma.$disconnect();
  }
}

clean();
